import { redirect } from "next/navigation";
import { PublicHeader } from "@/components/public-header";
import { PublicFooter } from "@/components/public-footer";
import { VendeurApp } from "@/components/vendeur-app";
import { createSupabaseServer } from "@/lib/supabase/server";
import { createSupabaseAdmin } from "@/lib/supabase/admin";

export default async function BoutiquePage() {
  const supabase = await createSupabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/auth");

  const admin = createSupabaseAdmin();

  const { data: profil } = await admin
    .from("utilisateurs")
    .select("verifie, boutique_activee, nom_entreprise_ou_personne, email, localisation, telephone")
    .eq("id", user.id)
    .single();

  if (!profil?.boutique_activee) redirect("/boutique/nouvelle");

  // AJOUT DE secteur_activite DANS LE SELECT
  const { data: boutique } = await admin
    .from("boutiques")
    .select("id, nom_public, adresse, theme_couleur, secteur_activite") 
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
        // On cast en 'any' pour éviter les erreurs TypeScript strictes sur les nouveaux champs ajoutés dynamiquement
        boutique={boutique as any}
        vendeurVerifie={profil?.verifie ?? false}
        annonces={annonces ?? []}
        demandesRecentes={demandesRecentes ?? []}
        pageActive="boutique"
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