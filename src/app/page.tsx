import { PublicHeader } from "@/components/public-header";
import { PublicFooter } from "@/components/public-footer";
import { VendeursCarousel } from "@/components/vendeurs-carousel";
import { HeroSlideshow } from "@/components/hero-slideshow";
import { AnnoncesInfiniteGrid } from "@/components/annonces-infinite-grid";
import { createSupabaseServer } from "@/lib/supabase/server";
import { getDecouverteVendeurs } from "@/modules/catalogue/decouverte-vendeurs";

const TAILLE_LOT = 12;

export default async function HomePage() {
  const supabase = await createSupabaseServer();

  // Hero : 4 annonces récentes avec photo
  const { data: annoncesHero } = await supabase
    .from("annonces")
    .select("id, nom_produit, photo_url, categorie, prix_vente")
    .eq("disponible", true)
    .not("photo_url", "is", null)
    .order("created_at", { ascending: false })
    .limit(4);

  // Premier lot du scroll infini (servi côté serveur pour le SEO)
  const { data: annoncesInitiales, count } = await supabase
    .from("annonces")
    .select(
      "id, nom_produit, marque, photo_url, categorie, prix_vente, boutiques(nom_public, adresse)",
      { count: "exact" },
    )
    .eq("disponible", true)
    .order("created_at", { ascending: false })
    .range(0, TAILLE_LOT - 1);

  const slides = annoncesHero ?? [];
  const initiales = annoncesInitiales ?? [];
  const total = count ?? 0;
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
            <h2 className="text-2xl font-bold">Tous les produits</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {total} produit{total > 1 ? "s" : ""} disponible
              {total > 1 ? "s" : ""} — faites défiler pour charger la suite
            </p>
          </div>
          {initiales.length === 0 ? (
            <p className="rounded-lg bg-card p-8 text-center text-sm text-muted-foreground">
              Aucun produit disponible pour le moment. Les annonces des
              vendeurs vérifiés apparaîtront ici.
            </p>
          ) : (
            <AnnoncesInfiniteGrid
              initial={initiales}
              initialHasMore={total > initiales.length}
            />
          )}
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}