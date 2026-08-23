import { redirect } from "next/navigation";
import { PublicHeader } from "@/components/public-header";
import { PublicFooter } from "@/components/public-footer";
import { VendeurApp } from "@/components/vendeur-app";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { LogoutButton } from "@/components/logout-button";
import { ProfilForm } from "./profil-form";
import { createSupabaseServer } from "@/lib/supabase/server";
import { createSupabaseAdmin } from "@/lib/supabase/admin";

export default async function ProfilPage() {
  const supabase = await createSupabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/auth");

  const admin = createSupabaseAdmin();

  const { data: profil } = await admin
    .from("utilisateurs")
    .select("*")
    .eq("id", user.id)
    .single();

  // Si boutique active → mini-site vendeur
  if (profil?.boutique_activee) {
    const { data: boutique } = await admin
      .from("boutiques")
      .select("id, nom_public, adresse")
      .eq("utilisateur_id", user.id)
      .single();

    if (!boutique) redirect("/boutique/nouvelle");

    const { data: annonces } = await admin
      .from("annonces")
      .select(
      "id, nom_produit, marque, categorie, photo_url, prix_fournisseur, prix_vente, stock_quantite, disponible, visible",
      )
      .eq("boutique_id", boutique.id)
      .order("created_at", { ascending: false });

    const annoncesIds = (annonces ?? []).map((a) => a.id);
    const { data: demandesRecentes } =
      annoncesIds.length > 0
        ? await admin
            .from("demandes")
            .select(
              "id, numero_affichage, statut, date_creation, numero_client, nom_entreprise_client, quantite",
            )
            .in("annonce_id", annoncesIds)
            .order("date_creation", { ascending: false })
            .limit(10)
        : { data: [] };

    return (
      <div className="flex min-h-screen flex-col bg-muted">
        <PublicHeader />
        <VendeurApp
          boutique={boutique}
          vendeurVerifie={profil?.verifie ?? false}
          annonces={annonces ?? []}
          demandesRecentes={demandesRecentes ?? []}
          pageActive="profil"
          profil={{
            nom: profil?.nom_entreprise_ou_personne ?? null,
            email: profil?.email ?? null,
            localisation: profil?.localisation ?? null,
            telephone: profil?.telephone ?? user.phone ?? null,
          }}
        />
        <PublicFooter />
      </div>
    );
  }

  // Sinon → interface simple (pas de boutique)
  return (
    <main className="flex min-h-screen items-center justify-center bg-muted p-4">
      <div className="w-full max-w-md space-y-4">
        <Card>
          <CardHeader>
            <CardTitle>Mon compte</CardTitle>
            <CardDescription>Profil utilisateur Marché Central</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <p>
              <span className="font-medium">Téléphone :</span>{" "}
              {profil?.telephone ?? user.phone ?? "—"}
            </p>
            <p>
              <span className="font-medium">Email :</span>{" "}
              {profil?.email || "—"}
            </p>
            <p>
              <span className="font-medium">Nom :</span>{" "}
              {profil?.nom_entreprise_ou_personne ?? "—"}
            </p>
            <p>
              <span className="font-medium">Localisation :</span>{" "}
              {profil?.localisation ?? "—"}
            </p>
            <p className="flex items-center justify-between gap-2">
              <span className="font-medium">Boutique :</span>
              {profil?.boutique_activee ? (
                <Badge variant="success">Activée</Badge>
              ) : (
                <>
                  <Badge variant="secondary">Non activée</Badge>
                </>
              )}
            </p>
            {!profil?.boutique_activee && (
              <a
                href="/boutique/nouvelle"
                className="block w-full rounded-md bg-primary px-4 py-2 text-center text-sm font-medium text-primary-foreground hover:bg-primary/90"
              >
                Activer ma boutique
              </a>
            )}
            {profil?.boutique_activee && (
              <a
                href="/catalogue"
                className="block w-full rounded-md border border-border px-4 py-2 text-center text-sm font-medium hover:bg-muted"
              >
                Gérer mon catalogue
              </a>
            )}
            <p className="flex items-center gap-2">
              <span className="font-medium">Statut vendeur :</span>
              {profil?.verifie ? (
                <Badge variant="success">Vérifié</Badge>
              ) : (
                <Badge variant="warning">En attente</Badge>
              )}
            </p>
            <div className="pt-2">
              <LogoutButton />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Compléter mon profil</CardTitle>
            <CardDescription>
              Ces informations servent à la mise en relation par l'équipe
              Marché Central. Elles ne sont jamais visibles publiquement.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ProfilForm
              initial={{
                nom_entreprise_ou_personne:
                  profil?.nom_entreprise_ou_personne ?? null,
                email: profil?.email ?? null,
                localisation: profil?.localisation ?? null,
              }}
            />
          </CardContent>
        </Card>
      </div>
    </main>
  );
}