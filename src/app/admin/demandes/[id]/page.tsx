import { redirect } from "next/navigation";
import Link from "next/link";
import { createSupabaseAdmin } from "@/lib/supabase/admin";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ActionsPanel } from "./actions-panel";
import { LivraisonPanel } from "./livraison-panel";
import { AjustementPrixPanel } from "./ajustement-prix-panel";

type Props = { params: Promise<{ id: string }> };

function BadgeStatut({ statut }: { statut: string }) {
  if (statut.startsWith("annulee")) return <Badge variant="destructive">Annulée</Badge>;
  switch (statut) {
    case "creee": return <Badge variant="secondary">Créée</Badge>;
    case "a_traiter": return <Badge variant="warning">À traiter</Badge>;
    case "stock_confirme": return <Badge variant="success">Stock confirmé</Badge>;
    case "lien_envoye": return <Badge variant="warning">Lien envoyé</Badge>;
    case "payee": return <Badge variant="success">Payée</Badge>;
    case "en_livraison": return <Badge variant="warning">En livraison</Badge>;
    case "cloturee": return <Badge variant="success">Clôturée</Badge>;
    default: return <Badge variant="secondary">{statut}</Badge>;
  }
}

function BadgeStatutContact({ statut }: { statut: string }) {
  switch (statut) {
    case "contacté": return <Badge variant="warning">Contacté</Badge>;
    case "rupture confirmée": return <Badge variant="destructive">Rupture confirmée</Badge>;
    case "stock confirmé": return <Badge variant="success">Stock confirmé</Badge>;
    default: return <Badge variant="secondary">Non contacté</Badge>;
  }
}

function extraireBoutique(annonce: any) {
  return Array.isArray(annonce?.boutiques) ? annonce?.boutiques?.[0] : annonce?.boutiques;
}

function extraireUtilisateur(boutique: any) {
  return Array.isArray(boutique?.utilisateurs) ? boutique?.utilisateurs?.[0] : boutique?.utilisateurs;
}

export default async function AdminDemandeDetailPage({ params }: Props) {
  const { id } = await params;
  const admin = createSupabaseAdmin();

  const { data: demande } = await admin
    .from("demandes")
.select(
  "id, numero_affichage, statut, date_creation, quantite, numero_client, nom_entreprise_client, prix_vente_negocie, annonces(id, nom_produit, prix_vente, prix_fournisseur, boutique_id, boutiques(nom_public, adresse, utilisateurs(nom_entreprise_ou_personne, telephone))), paiements(id, montant, statut_cinetpay, transaction_id, payment_url, date_paiement), livraisons(id, sous_traitant, statut, date_livraison)",
)
    .eq("id", id)
    .single();

  if (!demande) redirect("/admin/demandes");

  const { data: alternatifs } = await admin
    .from("demandes_vendeur_alternatif")
    .select(
      "id, ordre_priorite, statut_contact, annonces(nom_produit, prix_vente, prix_fournisseur, boutiques(nom_public, utilisateurs(nom_entreprise_ou_personne, telephone)))",
    )
    .eq("demande_id", id)
    .order("ordre_priorite", { ascending: true });

  const annonce = Array.isArray(demande.annonces) ? demande.annonces[0] : demande.annonces;
  const boutiqueChoisie = extraireBoutique(annonce);
  const vendeurChoisi = extraireUtilisateur(boutiqueChoisie);
const prixVenteFinal = demande.prix_vente_negocie ?? annonce?.prix_vente ?? 0;
const marge = annonce ? prixVenteFinal - annonce.prix_fournisseur : 0;
  const paiements = Array.isArray(demande.paiements) ? demande.paiements : [];
  const livraison = Array.isArray(demande.livraisons) && demande.livraisons.length > 0 ? demande.livraisons[0] : null;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/demandes"
            className="text-muted-foreground hover:text-foreground"
          >
            ←
          </Link>
          <h1 className="text-xl font-bold">{demande.numero_affichage}</h1>
          <BadgeStatut statut={demande.statut} />
        </div>
        <span className="text-sm text-muted-foreground">
          Créée le {new Date(demande.date_creation).toLocaleString("fr-FR")}
        </span>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Client</CardTitle>
            <CardDescription>Coordonnées complètes — visible uniquement De-Lect</CardDescription>
          </CardHeader>
          <CardContent className="space-y-1 text-sm">
            <p><span className="font-medium">Nom :</span> {demande.nom_entreprise_client ?? "—"}</p>
            <p><span className="font-medium">Téléphone :</span> {demande.numero_client ?? "—"}</p>
            <p><span className="font-medium">Quantité :</span> {demande.quantite}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Vendeur choisi</CardTitle>
            <CardDescription>À appeler pour confirmer le stock</CardDescription>
          </CardHeader>
          <CardContent className="space-y-1 text-sm">
            <p><span className="font-medium">Boutique :</span> {boutiqueChoisie?.nom_public ?? "—"}</p>
            <p><span className="font-medium">Entreprise :</span> {vendeurChoisi?.nom_entreprise_ou_personne ?? "—"}</p>
            <p><span className="font-medium">Téléphone :</span> {vendeurChoisi?.telephone ?? "—"}</p>
            <p><span className="font-medium">Adresse :</span> {boutiqueChoisie?.adresse ?? "—"}</p>
          </CardContent>
        </Card>

        <ActionsPanel demandeId={demande.id} statut={demande.statut} />
      </div>

<div className="grid gap-4 md:grid-cols-2">
  <Card>
    <CardHeader>
      <CardTitle className="text-base">Produit</CardTitle>
    </CardHeader>
    <CardContent>
      <Table>
        <TableBody>
          <TableRow>
            <TableCell className="font-medium">Produit</TableCell>
            <TableCell>{annonce?.nom_produit ?? "—"}</TableCell>
          </TableRow>
          <TableRow>
            <TableCell className="font-medium">Quantité</TableCell>
            <TableCell>{demande.quantite}</TableCell>
          </TableRow>
          <TableRow>
            <TableCell className="font-medium">Prix fournisseur</TableCell>
            <TableCell>
              {annonce?.prix_fournisseur?.toLocaleString("fr-FR")} FCFA
            </TableCell>
          </TableRow>
          <TableRow>
            <TableCell className="font-medium">Prix de vente standard</TableCell>
            <TableCell>
              {annonce?.prix_vente?.toLocaleString("fr-FR")} FCFA
            </TableCell>
          </TableRow>
          <TableRow>
            <TableCell className="font-medium">Prix de vente final</TableCell>
            <TableCell className="font-bold text-primary">
              {prixVenteFinal.toLocaleString("fr-FR")} FCFA
              {demande.prix_vente_negocie && (
                <Badge variant="outline" className="ml-2">
                  Négocié
                </Badge>
              )}
            </TableCell>
          </TableRow>
          <TableRow>
            <TableCell className="font-medium">Marge De-Lect</TableCell>
            <TableCell className="font-semibold text-primary">
              {marge.toLocaleString("fr-FR")} FCFA
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </CardContent>
  </Card>

  <AjustementPrixPanel
    demandeId={demande.id}
    prixFournisseur={annonce?.prix_fournisseur ?? 0}
    prixVenteStandard={annonce?.prix_vente ?? 0}
    prixVenteNegocie={demande.prix_vente_negocie}
    statut={demande.statut}
  />
</div>

      {paiements.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Paiement</CardTitle>
            <CardDescription>
              {paiements[0].statut_cinetpay === "paye"
                ? "Paiement reçu"
                : "En attente de paiement"}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p>
              <span className="font-medium">Montant :</span>{" "}
              {paiements[0].montant.toLocaleString("fr-FR")} FCFA
            </p>
            {paiements[0].transaction_id && (
              <p>
                <span className="font-medium">Transaction :</span>{" "}
                {paiements[0].transaction_id}
              </p>
            )}
            {paiements[0].statut_cinetpay === "en_attente" && paiements[0].payment_url && (
              <div className="mt-3 rounded-md bg-accent p-3">
                <p className="mb-2 text-xs font-medium">
                  Envoyez ce lien au client par SMS/WhatsApp :
                </p>
                <a
                  href={paiements[0].payment_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="break-all text-xs text-primary hover:underline"
                >
                  {paiements[0].payment_url}
                </a>
              </div>
            )}
            {paiements[0].date_paiement && (
              <p>
                <span className="font-medium">Payé le :</span>{" "}
                {new Date(paiements[0].date_paiement).toLocaleString("fr-FR")}
              </p>
            )}
          </CardContent>
        </Card>
      )}

{(demande.statut === "payee" || demande.statut === "en_livraison" || (demande.statut === "cloturee" && livraison)) && (
  <LivraisonPanel
    demandeId={demande.id}
    statut={demande.statut}
    livraison={livraison}
  />
)}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            Vendeurs alternatifs ({alternatifs?.length ?? 0})
          </CardTitle>
          <CardDescription>
            À contacter dans l'ordre si rupture chez le vendeur choisi
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!alternatifs || alternatifs.length === 0 ? (
            <p className="py-4 text-center text-sm text-muted-foreground">
              Aucun vendeur alternatif pour cette demande.
            </p>
          ) : (
            <>
              {/* MOBILE : cartes */}
              <div className="space-y-3 md:hidden">
                {alternatifs.map((alt) => {
                  const altAnnonce = Array.isArray(alt.annonces)
                    ? alt.annonces[0]
                    : alt.annonces;
                  const altBoutique = extraireBoutique(altAnnonce);
                  const altVendeur = extraireUtilisateur(altBoutique);
                  return (
                    <div
                      key={alt.id}
                      className="rounded-xl border border-border bg-muted/50 p-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-muted-foreground">
                          Priorité {alt.ordre_priorite}
                        </span>
                        <BadgeStatutContact statut={alt.statut_contact} />
                      </div>
                      <p className="mt-2 text-sm font-medium">
                        {altBoutique?.nom_public ?? "—"}
                      </p>
                      <p className="text-sm">{altAnnonce?.nom_produit ?? "—"}</p>
                      <p className="text-sm text-muted-foreground">
                        {altAnnonce?.prix_vente?.toLocaleString("fr-FR")} FCFA
                      </p>
                      <p className="mt-1 text-sm font-medium text-primary">
                        📞 {altVendeur?.telephone ?? "—"}
                      </p>
                    </div>
                  );
                })}
              </div>

              {/* DESKTOP : tableau */}
              <div className="hidden md:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Ordre</TableHead>
                      <TableHead>Boutique</TableHead>
                      <TableHead>Produit</TableHead>
                      <TableHead>Prix vente</TableHead>
                      <TableHead>Téléphone</TableHead>
                      <TableHead>Statut contact</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {alternatifs.map((alt) => {
                      const altAnnonce = Array.isArray(alt.annonces)
                        ? alt.annonces[0]
                        : alt.annonces;
                      const altBoutique = extraireBoutique(altAnnonce);
                      const altVendeur = extraireUtilisateur(altBoutique);
                      return (
                        <TableRow key={alt.id}>
                          <TableCell className="font-medium">
                            {alt.ordre_priorite}
                          </TableCell>
                          <TableCell>{altBoutique?.nom_public ?? "—"}</TableCell>
                          <TableCell>{altAnnonce?.nom_produit ?? "—"}</TableCell>
                          <TableCell>
                            {altAnnonce?.prix_vente?.toLocaleString("fr-FR")} FCFA
                          </TableCell>
                          <TableCell>{altVendeur?.telephone ?? "—"}</TableCell>
                          <TableCell>
                            <BadgeStatutContact statut={alt.statut_contact} />
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            </>
          )}         
        </CardContent>
      </Card>
    </div>
  );
}