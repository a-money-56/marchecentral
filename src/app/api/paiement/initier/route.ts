import { NextResponse } from "next/server";
import { createSupabaseAdmin } from "@/lib/supabase/admin";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { reference, annonce_id, quantite, nom, telephone, montant, produit } = body;

    // 1. 🛡️ VÉRIFICATION STRICTE DU TÉLÉPHONE (Comme BlakRock)
    const cleanPhone = String(telephone || "").replace(/\D/g, "");
    if (!cleanPhone.startsWith("237") || cleanPhone.length !== 12) {
      return NextResponse.json(
        { error: "Numéro de téléphone invalide. Format attendu : 237 suivi de 9 chiffres." }, 
        { status: 400 }
      );
    }
    const formattedPhone = `+${cleanPhone}`;

    const supabase = createSupabaseAdmin();
    let finalReference = reference;
    let transactionId = "";

    // 2. GESTION DES ACHATS DIRECTS (Nouveau flux)
    if (reference && reference.startsWith("DIRECT-")) {
      // Générer une vraie référence de commande officielle
      finalReference = `MC-${Date.now()}-${Math.floor(Math.random() * 9999)}`;
      transactionId = finalReference;

      // Créer la demande en base de données (Statut: creee)
      const { error: insertError } = await supabase.from("demandes").insert({
        annonce_id: annonce_id || null,
        numero_affichage: finalReference,
        statut: "creee",
        quantite: quantite || 1,
        // Si ta table 'demandes' exige un utilisateur_id, mets null pour les invités, 
        // ou adapte selon ta structure MCD.
      });

      if (insertError) {
        console.error("❌ Erreur création demande:", insertError);
        return NextResponse.json({ error: "Erreur lors de la création de la commande." }, { status: 500 });
      }
    } else {
      // 3. FLUX EXISTANT : Vérifier si la référence classique existe
      const { data: demande, error } = await supabase
        .from("demandes")
        .select("id, numero_affichage")
        .eq("numero_affichage", reference)
        .single();

      if (error || !demande) {
        return NextResponse.json({ error: "Référence introuvable" }, { status: 404 });
      }
      finalReference = demande.numero_affichage;
      transactionId = demande.id;
    }

    // 4. APPEL AU VPS BRIDGE (Inspiré de BlakRock)
    const vpsIp = process.env.VPS_IP_ADDRESS || "137.74.168.229";
    // ⚠️ IMPORTANT : Assure-toi que VPS_BRIDGE_SECRET est défini dans ton fichier .env.local et sur le VPS
    const bridgeSecret = process.env.VPS_BRIDGE_SECRET || "secret_par_defaut_si_pas_configure"; 

    const vpsResponse = await fetch(`http://${vpsIp}:3001/initiate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-bridge-secret": bridgeSecret,
      },
      body: JSON.stringify({
        amount: montant,
        currency: "XAF",
        merchant_transaction_id: transactionId,
        client_email: "client@marchecentral.cm", // Email par défaut pour les invités
        client_first_name: nom.split(" ")[0] || "Client",
        client_last_name: nom.split(" ").slice(1).join(" ") || "MarchéCentral",
        client_phone_number: formattedPhone,
        description: produit || `Commande ${finalReference}`,
      }),
    });

    const vpsData = await vpsResponse.json();

    if (!vpsResponse.ok || !vpsData.success) {
      console.error("❌ Erreur VPS Bridge:", vpsData);
      return NextResponse.json(
        { error: "Erreur passerelle de paiement", details: vpsData }, 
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