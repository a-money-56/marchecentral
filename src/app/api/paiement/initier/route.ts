import { NextResponse } from "next/server";
import { createSupabaseAdmin } from "@/lib/supabase/admin";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { reference, annonce_id, quantite, nom, telephone, montant, produit } = body;

    // 1. 🛡️ VÉRIFICATION STRICTE DU TÉLÉPHONE (Copie conforme BlakRock)
    const cleanPhone = String(telephone || "").replace(/\D/g, "");
    if (!cleanPhone.startsWith("237") || cleanPhone.length !== 12) {
      return NextResponse.json(
        { error: "Numéro de téléphone invalide. Format attendu : 237 suivi de 9 chiffres." }, 
        { status: 400 }
      );
    }
    const formattedPhone = `+${cleanPhone}`;

    const supabase = createSupabaseAdmin();
    let transactionId = "";
    let finalReference = reference;

    // 2. GESTION DES ACHATS DIRECTS (Nouveau flux simplifié type BlakRock)
    if (reference && reference.startsWith("DIRECT-")) {
      // Générer un ID unique pour cette transaction
      transactionId = `MC-DIRECT-${Date.now()}-${Math.floor(Math.random() * 9999)}`;
      finalReference = transactionId;

      // Créer la demande en base de données (Statut: creee) avec les colonnes du schéma ER
      const { data: insertedDemande, error: insertError } = await supabase
        .from("demandes")
        .insert({
          utilisateur_id: null, // Achat invité (null autorisé ou à adapter selon ta contrainte Supabase)
          annonce_id: annonce_id || null,
          statut: "creee",
          date_creation: new Date().toISOString(),
          numero_client: formattedPhone,
          nom_entreprise_client: nom || "Client Invité",
        })
        .select("id")
        .single();

      if (insertError) {
        console.error("❌ Erreur création demande:", insertError);
        return NextResponse.json({ error: "Erreur lors de la création de la commande en base." }, { status: 500 });
      }
      
      // On utilise l'ID réel de la demande créée comme merchant_transaction_id pour le VPS
      transactionId = insertedDemande.id;
    } else {
      // 3. FLUX EXISTANT : Vérifier si la référence classique existe
      const { data: demande, error } = await supabase
        .from("demandes")
        .select("id")
        .eq("numero_affichage", reference) // Ou .eq("id", reference) selon ton schéma
        .single();

      if (error || !demande) {
        return NextResponse.json({ error: "Référence introuvable" }, { status: 404 });
      }
      transactionId = demande.id;
    }

    // 4. APPEL AU VPS BRIDGE (Payload identique à BlakRock)
    const vpsIp = process.env.VPS_IP_ADDRESS || "137.74.168.229";
    const bridgeSecret = process.env.VPS_BRIDGE_SECRET; 

    if (!bridgeSecret) {
      console.error("❌ Secret VPS manquant dans les variables d'environnement (.env.local)");
      return NextResponse.json({ error: "Erreur de configuration serveur (Secret manquant)" }, { status: 500 });
    }

    console.log("🚀 Appel VPS Bridge pour:", {
      amount: Number(montant),
      merchant_transaction_id: transactionId,
      client_phone_number: formattedPhone,
    });

    const vpsResponse = await fetch(`http://${vpsIp}:3001/initiate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-bridge-secret": bridgeSecret,
      },
      body: JSON.stringify({
        amount: Number(montant), // Doit être un nombre
        currency: "XAF",
        merchant_transaction_id: transactionId,
        client_email: "client@marchecentral.cm",
        client_first_name: nom.split(" ")[0] || "Client",
        client_last_name: nom.split(" ").slice(1).join(" ") || "MarchéCentral",
        client_phone_number: formattedPhone,
        description: produit || `Commande ${finalReference}`,
      }),
    });

    const vpsData = await vpsResponse.json();
    console.log("📡 Réponse brute du VPS:", vpsData);

    if (!vpsResponse.ok || !vpsData.success) {
      console.error("❌ Erreur VPS Bridge détaillée:", vpsData);
      return NextResponse.json(
        { 
          error: "Erreur passerelle de paiement", 
          details: vpsData.error || "Le serveur de paiement a rejeté la requête." 
        }, 
        { status: 502 }
      );
    }

    // 5. RETOUR RÉUSSI AU FRONTEND
    return NextResponse.json({ 
      payment_url: vpsData.payment_url,
      reference: finalReference 
    });

  } catch (error: any) {
    console.error("❌ Erreur inattendue initiate-payment:", error);
    return NextResponse.json({ error: "Erreur serveur: " + error.message }, { status: 500 });
  }
}