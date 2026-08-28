import { NextResponse } from "next/server";
import { createSupabaseAdmin } from "@/lib/supabase/admin";

export async function POST(req: Request) {
  try {
    const { reference, nom, telephone } = await req.json();
    
    const refNorm = String(reference ?? "").toLowerCase().replace(/[^a-z0-9]/g, "");
    const nomComplet = String(nom ?? "").trim();
    
    // CORRECTION 1 : On ne garde QUE les chiffres (le '+' est supprimé)
    const telChiffresSeuls = String(telephone ?? "").replace(/[^\d]/g, "");
    
    // On s'assure que le numéro commence bien par 237
    const tel = telChiffresSeuls.startsWith("237") 
      ? telChiffresSeuls 
      : `237${telChiffresSeuls}`;

    if (refNorm.length < 2 || !nomComplet || !tel) {
      return NextResponse.json(
        { error: "Référence, nom et téléphone requis" },
        { status: 400 }
      );
    }

    const admin = createSupabaseAdmin();

    // 1. Retrouver la commande par référence
    const { data: demandes } = await admin
      .from("demandes")
      .select("id, numero_affichage, annonces(nom_produit, prix_vente)");

    const correspondances = (demandes ?? []).filter((d: any) => {
      const idNorm = (d.id as string).toLowerCase().replace(/[^a-z0-9]/g, "");
      const numNorm = String(d.numero_affichage ?? "").toLowerCase().replace(/[^a-z0-9]/g, "");
      return (
        idNorm.startsWith(refNorm) ||
        (numNorm.length > 0 && numNorm.endsWith(refNorm))
      );
    });

    if (correspondances.length !== 1) {
      return NextResponse.json(
        { error: "Référence introuvable" },
        { status: 404 }
      );
    }

    const demande: any = correspondances[0];
    const annonce = Array.isArray(demande.annonces) ? demande.annonces[0] : demande.annonces;
    const montant = Number(annonce?.prix_vente ?? 0);
    
    if (!montant || montant <= 0) {
      return NextResponse.json(
        { error: "Montant indisponible ou invalide" },
        { status: 400 }
      );
    }

    // 2. Bloquer si déjà payée
    const { data: paiementsExistants } = await admin
      .from("paiements")
      .select("statut_cinetpay")
      .eq("demande_id", demande.id);

    if ((paiementsExistants ?? []).some((p: any) => p.statut_cinetpay === "paye")) {
      return NextResponse.json(
        { error: "Cette commande est déjà payée" },
        { status: 400 }
      );
    }

    // 3. Appeler le pont de paiement
    const parties = nomComplet.split(/\s+/).filter(Boolean);
    
    const prenom = parties[0] ?? "Client";
    
    // CORRECTION 2 : Si l'utilisateur n'a donné qu'un seul mot, on met "Client" en nom de famille 
    // pour éviter que CinetPay ne rejette une chaîne vide.
    const nomFamille = parties.length > 1 ? parties.slice(1).join(" ") : "Client";
    
    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "https://marchecentral.pro";

    const bridgeRes = await fetch(
      `${process.env.PAYMENT_BRIDGE_URL}/initiate`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-bridge-secret": process.env.PAYMENT_BRIDGE_SECRET ?? "",
        },
        body: JSON.stringify({
          amount: montant,
          demande_id: demande.id,
          description: `Commande ${String(reference ?? "").trim().toUpperCase()} — Marché Central`,
          client_phone_number: tel, // Envoie "237656653038" (sans le +)
          client_first_name: prenom,
          client_last_name: nomFamille, // Ne sera jamais vide
          success_url: `${appUrl}/paiement/succes`,
          failed_url: `${appUrl}/paiement/echec`,
        }),
      }
    );

    const bridgeData = await bridgeRes.json().catch(() => ({}));
    
    if (!bridgeRes.ok || !bridgeData.payment_url) {
      console.error("❌ Erreur bridge:", {
        status: bridgeRes.status,
        bridgeData,
      });
      return NextResponse.json(
        {
          error: bridgeData.error ?? "Erreur du pont de paiement",
          details: bridgeData.details ?? bridgeData,
        },
        { status: 502 }
      );
    }

    // 4. Enregistrer le paiement en base
    const { error: insertError } = await admin.from("paiements").insert({
      demande_id: demande.id,
      montant,
      transaction_id: bridgeData.merchant_transaction_id,
      payment_url: bridgeData.payment_url,
      statut_cinetpay: "en_attente",
    });

    if (insertError) {
      console.error("❌ Erreur insertion paiement:", insertError);
      return NextResponse.json({ error: "Erreur lors de l'enregistrement du paiement" }, { status: 500 });
    }

    return NextResponse.json({ payment_url: bridgeData.payment_url });
  } catch (error) {
    console.error("❌ Erreur serveur initier paiement:", error);
    return NextResponse.json({ error: "Erreur serveur interne" }, { status: 500 });
  }
}