import { NextResponse } from "next/server";
import { createSupabaseAdmin } from "@/lib/supabase/admin";
import { exigerAdmin } from "@/modules/back-office/guards";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  await exigerAdmin();
  const { id } = await params;
  const body = await req.json();
  const action = body?.action as string;

  const admin = createSupabaseAdmin();
  const { data: demande } = await admin
    .from("demandes")
    .select("*")
    .eq("id", id)
    .single();

  if (!demande) {
    return NextResponse.json({ error: "Demande introuvable" }, { status: 404 });
  }

  let nouveauStatut = demande.statut;
  let message = "";

  switch (action) {
    case "marquer_a_traiter":
      if (demande.statut !== "creee") {
        return NextResponse.json({ error: "Statut invalide pour cette action" }, { status: 400 });
      }
      nouveauStatut = "a_traiter";
      message = "Demande marquée à traiter";
      break;

    case "stock_confirme":
      if (demande.statut !== "a_traiter") {
        return NextResponse.json({ error: "Statut invalide pour cette action" }, { status: 400 });
      }
      nouveauStatut = "stock_confirme";
      message = "Stock confirmé (lien CinetPay à envoyer)";
      break;

    case "rupture_stock":
      if (demande.statut !== "a_traiter") {
        return NextResponse.json({ error: "Statut invalide pour cette action" }, { status: 400 });
      }
      // Chercher le premier vendeur alternatif disponible
      const { data: alternatifs } = await admin
        .from("demandes_vendeur_alternatif")
        .select("id, ordre_priorite, annonce_id, statut_contact")
        .eq("demande_id", id)
        .in("statut_contact", ["non contacté", "contacté"])
        .order("ordre_priorite", { ascending: true })
        .limit(1);

      if (alternatifs && alternatifs.length > 0) {
        // Bascule sur l'alternatif
        const alt = alternatifs[0];
        
        // Marquer l'ancien vendeur choisi comme rupture
        await admin
          .from("demandes_vendeur_alternatif")
          .insert({
            demande_id: id,
            annonce_id: demande.annonce_id,
            ordre_priorite: 0, // ordre 0 = vendeur initial en rupture
            statut_contact: "rupture confirmée",
          });

        // Mettre à jour la demande vers le nouveau vendeur
        await admin
          .from("demandes")
          .update({
            annonce_id: alt.annonce_id,
            statut: "a_traiter", // reste à traiter pour appeler le nouveau vendeur
          })
          .eq("id", id);

        // Supprimer le DVA utilisé (il devient le vendeur choisi)
        await admin
          .from("demandes_vendeur_alternatif")
          .delete()
          .eq("id", alt.id);

        message = `Bascule sur vendeur alternatif (ordre ${alt.ordre_priorite}). Appelez-le pour confirmer le stock.`;
      } else {
        // Aucun alternatif disponible → annulation
        nouveauStatut = "annulee_rupture_stock";
        message = "Aucun vendeur alternatif disponible. Demande annulée.";
      }
      break;

    case "lien_envoye":
      if (demande.statut !== "stock_confirme") {
        return NextResponse.json({ error: "Statut invalide pour cette action" }, { status: 400 });
      }
      nouveauStatut = "lien_envoye";
      message = "Lien de paiement envoyé au client";
      break;

    case "payee":
      if (demande.statut !== "lien_envoye") {
        return NextResponse.json({ error: "Statut invalide pour cette action" }, { status: 400 });
      }
      nouveauStatut = "payee";
      message = "Paiement reçu";
      break;

    case "en_livraison":
      if (demande.statut !== "payee") {
        return NextResponse.json({ error: "Statut invalide pour cette action" }, { status: 400 });
      }
      nouveauStatut = "en_livraison";
      message = "Livraison en cours";
      break;

    case "cloturee":
      if (demande.statut !== "en_livraison") {
        return NextResponse.json({ error: "Statut invalide pour cette action" }, { status: 400 });
      }
      nouveauStatut = "cloturee";
      message = "Demande clôturée";
      break;

    case "annulee_sans_paiement":
      if (demande.statut !== "lien_envoye") {
        return NextResponse.json({ error: "Statut invalide pour cette action" }, { status: 400 });
      }
      nouveauStatut = "annulee_sans_paiement";
      message = "Demande annulée (délai dépassé)";
      break;

    default:
      return NextResponse.json({ error: "Action inconnue" }, { status: 400 });
  }

  if (nouveauStatut !== demande.statut) {
    await admin
      .from("demandes")
      .update({ statut: nouveauStatut })
      .eq("id", id);
  }

  return NextResponse.json({ success: true, message, nouveauStatut });
}