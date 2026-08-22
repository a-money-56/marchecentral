import { NextResponse } from "next/server";
import { createSupabaseAdmin } from "@/lib/supabase/admin";
import { exigerAdmin } from "@/modules/back-office/guards";
import { initiatePayment } from "@/modules/paiement/bridge";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  await exigerAdmin();
  const { id } = await params;
  const body = await req.json();
  const action = body?.action as string;

  console.log(`[ACTION] demande=${id} action=${action}`);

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

  try {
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

        const { data: annonce } = await admin
          .from("annonces")
          .select("prix_vente, nom_produit")
          .eq("id", demande.annonce_id)
          .single();

        if (!annonce) {
          return NextResponse.json({ error: "Annonce introuvable" }, { status: 404 });
        }

        // UC10 : le lien de paiement utilise le prix négocié s'il existe
        const prixUnitaire = demande.prix_vente_negocie ?? annonce.prix_vente;
        const montant = prixUnitaire * demande.quantite;

        const { data: paiement, error: paiementError } = await admin
          .from("paiements")
          .insert({
            demande_id: id,
            montant,
            statut_cinetpay: "en_attente",
          })
          .select()
          .single();

        if (paiementError || !paiement) {
          console.error("Erreur création paiement:", paiementError);
          return NextResponse.json({ error: "Erreur création paiement" }, { status: 500 });
        }

        const nomParts = (demande.nom_entreprise_client || "").split(" ");
        const client_first_name = nomParts[0] || "";
        const client_last_name = nomParts.slice(1).join(" ") || "";

        const bridgeResponse = await initiatePayment({
          amount: montant,
          currency: "XAF",
          demande_id: id,
          description: `Demande ${demande.numero_affichage} - ${annonce.nom_produit}`,
          client_phone_number: demande.numero_client || "",
          client_first_name,
          client_last_name,
          success_url: `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/paiement/success`,
          failed_url: `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/paiement/failed`,
          notify_url: `http://137.74.168.229:3002/webhook`,
        });

        if (!bridgeResponse.success || !bridgeResponse.payment_url) {
          console.error("Erreur pont paiement:", bridgeResponse.error);
          return NextResponse.json(
            { error: "Erreur génération lien CinetPay", details: bridgeResponse.error },
            { status: 500 }
          );
        }

        await admin
          .from("paiements")
          .update({
            transaction_id: bridgeResponse.merchant_transaction_id,
            payment_url: bridgeResponse.payment_url,
          })
          .eq("id", paiement.id);

        nouveauStatut = "stock_confirme";
        message = `Stock confirmé. Lien de paiement : ${bridgeResponse.payment_url}`;
        break;

      case "rupture_stock":
        if (demande.statut !== "a_traiter") {
          return NextResponse.json({ error: "Statut invalide pour cette action" }, { status: 400 });
        }
        const { data: alternatifs } = await admin
          .from("demandes_vendeur_alternatif")
          .select("id, ordre_priorite, annonce_id, statut_contact")
          .eq("demande_id", id)
          .in("statut_contact", ["non contacté", "contacté"])
          .order("ordre_priorite", { ascending: true })
          .limit(1);

        if (alternatifs && alternatifs.length > 0) {
          const alt = alternatifs[0];

          await admin
            .from("demandes_vendeur_alternatif")
            .insert({
              demande_id: id,
              annonce_id: demande.annonce_id,
              ordre_priorite: 0,
              statut_contact: "rupture confirmée",
            });

          await admin
            .from("demandes")
            .update({
              annonce_id: alt.annonce_id,
              statut: "a_traiter",
            })
            .eq("id", id);

          await admin
            .from("demandes_vendeur_alternatif")
            .delete()
            .eq("id", alt.id);

          message = `Bascule sur vendeur alternatif (ordre ${alt.ordre_priorite}). Appelez-le pour confirmer le stock.`;
        } else {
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

        await admin
          .from("paiements")
          .update({
            statut_cinetpay: "paye",
            date_paiement: new Date().toISOString(),
          })
          .eq("demande_id", id);

        nouveauStatut = "payee";
        message = "Paiement reçu";
        break;

      case "en_livraison":
        if (demande.statut !== "payee") {
          return NextResponse.json({ error: "Statut invalide pour cette action" }, { status: 400 });
        }

        const sousTraitant = body?.sous_traitant as string;
        if (!sousTraitant || !sousTraitant.trim()) {
          return NextResponse.json({ error: "Sous-traitant requis" }, { status: 400 });
        }

        const { error: livraisonError } = await admin
          .from("livraisons")
          .insert({
            demande_id: id,
            sous_traitant: sousTraitant.trim(),
            statut: "en_cours",
          });

        if (livraisonError) {
          console.error("Erreur création livraison:", livraisonError);
          return NextResponse.json({ error: "Erreur création livraison" }, { status: 500 });
        }

        nouveauStatut = "en_livraison";
        message = `Livraison organisée avec ${sousTraitant}`;
        break;

      case "cloturee":
        if (demande.statut !== "en_livraison") {
          return NextResponse.json({ error: "Statut invalide pour cette action" }, { status: 400 });
        }

        await admin
          .from("livraisons")
          .update({
            statut: "livree",
            date_livraison: new Date().toISOString(),
          })
          .eq("demande_id", id);

        const { data: annonceContact } = await admin
          .from("annonces")
          .select("boutique_id, boutiques(utilisateur_id)")
          .eq("id", demande.annonce_id)
          .single();

        const boutique = Array.isArray(annonceContact?.boutiques)
          ? annonceContact.boutiques[0]
          : annonceContact?.boutiques;

        if (boutique?.utilisateur_id) {
          const { data: utilisateurVendeur } = await admin
            .from("utilisateurs")
            .select("nom_entreprise_ou_personne, telephone, email")
            .eq("id", boutique.utilisateur_id)
            .single();

          const { error: contactVendeurError } = await admin.from("contacts").upsert({
            utilisateur_id: boutique.utilisateur_id,
            nom: utilisateurVendeur?.nom_entreprise_ou_personne || "Vendeur",
            telephone: utilisateurVendeur?.telephone || null,
            email: utilisateurVendeur?.email || null,
            type_relation: "vendeur",
            date_ajout: new Date().toISOString(),
          }, { onConflict: "utilisateur_id,type_relation" });

          if (contactVendeurError) {
            console.error("Erreur upsert contact vendeur:", contactVendeurError);
          }
        }

        if (demande.utilisateur_id) {
          const { data: utilisateurClient } = await admin
            .from("utilisateurs")
            .select("nom_entreprise_ou_personne, telephone, email")
            .eq("id", demande.utilisateur_id)
            .single();

          const { error: contactClientError } = await admin.from("contacts").upsert({
            utilisateur_id: demande.utilisateur_id,
            nom: utilisateurClient?.nom_entreprise_ou_personne || demande.nom_entreprise_client || "Client",
            telephone: utilisateurClient?.telephone || demande.numero_client || null,
            email: utilisateurClient?.email || null,
            type_relation: "client",
            date_ajout: new Date().toISOString(),
          }, { onConflict: "utilisateur_id,type_relation" });

          if (contactClientError) {
            console.error("Erreur upsert contact client:", contactClientError);
          }
        }

        nouveauStatut = "cloturee";
        message = "Demande clôturée. Contacts mis à jour.";
        break;

      case "annulee_sans_paiement":
        if (demande.statut !== "lien_envoye") {
          return NextResponse.json({ error: "Statut invalide pour cette action" }, { status: 400 });
        }
        nouveauStatut = "annulee_sans_paiement";
        message = "Demande annulée (délai dépassé)";
        break;

      // UC10 : ajustement manuel du prix de vente pour cette demande
      case "ajuster_prix": {
        if (!["creee", "a_traiter"].includes(demande.statut)) {
          return NextResponse.json(
            { error: "Statut invalide pour cette action" },
            { status: 400 },
          );
        }

        const prixBrut = body?.prix_vente_negocie;

        if (prixBrut === null || prixBrut === undefined) {
          await admin
            .from("demandes")
            .update({ prix_vente_negocie: null })
            .eq("id", id);
          message = "Prix réinitialisé au prix standard";
        } else {
          const prix = Number(prixBrut);
          if (Number.isNaN(prix) || prix <= 0) {
            return NextResponse.json({ error: "Prix invalide" }, { status: 400 });
          }
          await admin
            .from("demandes")
            .update({ prix_vente_negocie: prix })
            .eq("id", id);
          message = "Prix négocié enregistré";
        }
        break;
      }

      default:
        return NextResponse.json({ error: "Action inconnue" }, { status: 400 });
    }
  } catch (error) {
    console.error(`[ACTION] Erreur non gérée pour action=${action}:`, error);
    return NextResponse.json(
      { error: "Erreur interne du serveur", details: (error as Error).message },
      { status: 500 }
    );
  }

  if (nouveauStatut !== demande.statut) {
    await admin
      .from("demandes")
      .update({ statut: nouveauStatut })
      .eq("id", id);
  }

  return NextResponse.json({ success: true, message, nouveauStatut });
}