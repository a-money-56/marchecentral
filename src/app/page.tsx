import { AnnonceCard } from "@/components/annonce-card";
import { PublicHeader } from "@/components/public-header";
import { VendeursCarousel } from "@/components/vendeurs-carousel";
import { createSupabaseServer } from "@/lib/supabase/server";
import { getDecouverteVendeurs } from "@/modules/catalogue/decouverte-vendeurs";

export default async function HomePage() {
  const supabase = await createSupabaseServer();
  const { data: annonces } = await supabase
    .from("annonces")
    .select(
      "id, nom_produit, marque, photo_url, categorie, prix_vente, boutiques(nom_public)",
    )
    .eq("disponible", true)
    .order("created_at", { ascending: false })
    .limit(6);

  const list = annonces ?? [];
  const decouverte = await getDecouverteVendeurs();

  return (
    <div className="min-h-screen bg-muted">
      <PublicHeader />
      <main className="mx-auto max-w-5xl px-4 py-8">
        <section className="rounded-lg bg-card p-8 text-center shadow-sm">
          <h1 className="text-3xl font-extrabold">
            Le matériel professionnel au{" "}
            <span className="text-primary">meilleur prix</span>.
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Électrique, BTP, plomberie, réseaux & télécom. Des produits
            disponibles chez plusieurs vendeurs au Cameroun.
          </p>
        </section>

        {decouverte.length > 0 && (
          <section className="mt-8">
            <div className="mb-4">
              <h2 className="text-lg font-bold">Découvrez nos vendeurs</h2>
              <p className="text-xs text-muted-foreground">
                Un produit de chaque boutique vérifiée de la plateforme
              </p>
            </div>
            <VendeursCarousel items={decouverte} />
          </section>
        )}

        <section className="mt-8">
          <h2 className="mb-4 text-lg font-bold">Les plus demandés</h2>
          {list.length === 0 ? (
            <p className="rounded-md bg-card p-8 text-center text-sm text-muted-foreground">
              Aucun produit disponible pour le moment. Les annonces des
              vendeurs vérifiés apparaîtront ici.
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
              {list.map((a) => (
                <AnnonceCard key={a.id} annonce={a} />
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}