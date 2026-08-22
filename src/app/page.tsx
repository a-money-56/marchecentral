import { AnnonceCard } from "@/components/annonce-card";
import { PublicHeader } from "@/components/public-header";
import { PublicFooter } from "@/components/public-footer";
import { VendeursCarousel } from "@/components/vendeurs-carousel";
import { HeroSlideshow } from "@/components/hero-slideshow";
import { createSupabaseServer } from "@/lib/supabase/server";
import { getDecouverteVendeurs } from "@/modules/catalogue/decouverte-vendeurs";

export default async function HomePage() {
  const supabase = await createSupabaseServer();

  const { data: annoncesHero } = await supabase
    .from("annonces")
    .select("id, nom_produit, photo_url, categorie, prix_vente")
    .eq("disponible", true)
    .not("photo_url", "is", null)
    .order("created_at", { ascending: false })
    .limit(4);

  const { data: annoncesPopulaires } = await supabase
    .from("annonces")
    .select(
      "id, nom_produit, marque, photo_url, categorie, prix_vente, boutiques(nom_public)",
    )
    .eq("disponible", true)
    .order("created_at", { ascending: false })
    .limit(8);

  const slides = annoncesHero ?? [];
  const populaires = annoncesPopulaires ?? [];
  const decouverte = await getDecouverteVendeurs();

  return (
    <div className="flex min-h-screen flex-col bg-muted">
      <PublicHeader />

      {slides.length > 0 && <HeroSlideshow slides={slides} />}

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8">
        {decouverte.length > 0 && (
          <section className="mb-12">
            <div className="mb-6">
              <h2 className="text-2xl font-bold">Découvrez nos vendeurs</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Un produit de chaque boutique vérifiée de la plateforme
              </p>
            </div>
            <VendeursCarousel items={decouverte} />
          </section>
        )}

        <section>
          <div className="mb-6">
            <h2 className="text-2xl font-bold">Les plus demandés</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Les produits les plus récents disponibles sur Marché Central
            </p>
          </div>
          {populaires.length === 0 ? (
            <p className="rounded-lg bg-card p-8 text-center text-sm text-muted-foreground">
              Aucun produit disponible pour le moment. Les annonces des
              vendeurs vérifiés apparaîtront ici.
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
              {populaires.map((a) => (
                <AnnonceCard key={a.id} annonce={a} />
              ))}
            </div>
          )}
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}