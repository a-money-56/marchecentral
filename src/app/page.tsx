import { PublicHeader } from "@/components/public-header";
import { PublicFooter } from "@/components/public-footer";
import { VendeursCarousel } from "@/components/vendeurs-carousel";
import { HeroSlideshow } from "@/components/hero-slideshow";
import { AnnoncesInfiniteGrid } from "@/components/annonces-infinite-grid";
import { RecommandationsPerso } from "@/components/recommandations-perso";
import { AnnonceCard } from "@/components/annonce-card";
import { PubliciteCarousel } from "@/components/publicite-carousel";
import { ScrollReveal } from "@/components/scroll-reveal";
import { SectionBannerClient } from "@/components/section-banner-client";
import { createSupabaseServer } from "@/lib/supabase/server";
import { getDecouverteVendeurs } from "@/modules/catalogue/decouverte-vendeurs";
import { CoupsDeCoeur } from "@/components/coups-de-coeur";
import { RecherchesConnexes } from "@/components/recherches-connexes";
import { ExplorerServices } from "@/components/explorer-services";
import { InfiniteProductCarousel } from "@/components/infinite-product-carousel";

type BoutiqueInfo = { nom_public: string | null; adresse: string | null };

type Annonce = {
  id: string;
  nom_produit: string;
  marque: string | null;
  photo_url: string | null;
  photos?: string[] | string | null; // AJOUTÉ : pour le compteur de photos
  categorie: string;
  prix_vente: number;
  boutiques: BoutiqueInfo[] | BoutiqueInfo | null;
};

const TAILLE_LOT = 12;

export default async function HomePage() {
  const supabase = await createSupabaseServer();

  // 1. Hero Slideshow
  const { data: annoncesHero } = await supabase
    .from("annonces")
    .select("id, nom_produit, photo_url, photos, categorie, prix_vente")
    .eq("disponible", true)
    .not("photo_url", "is", null)
    .order("created_at", { ascending: false })
    .limit(4);

  // 2. Les plus demandés (CORRECTION ROBUSTE POUR RÉCUPÉRER 'photos')
  const { data: topDemandes } = await supabase.rpc("top_annonces_demandees", { n: 8 });
  
  let top: Annonce[] = [];
  if (topDemandes && topDemandes.length > 0) {
    const ids = topDemandes.map((t: any) => t.id);
    const { data: annoncesCompletes } = await supabase
      .from("annonces")
      .select("id, nom_produit, marque, photo_url, photos, categorie, prix_vente, boutiques(nom_public, adresse)")
      .in("id", ids);
    
    if (annoncesCompletes) {
      // On remet dans l'ordre d'origine du RPC si nécessaire, ou on garde l'ordre de la requête
      top = annoncesCompletes.map((a: any) => ({
        ...a,
        boutiques: Array.isArray(a.boutiques) ? a.boutiques[0] : a.boutiques,
      }));
    }
  }

  // 3. Tous les produits (Grille infinie)
  const { data: annoncesInitiales, count } = await supabase
    .from("annonces")
    .select("id, nom_produit, marque, photo_url, photos, categorie, prix_vente, boutiques(nom_public, adresse)", { count: "exact" })
    .eq("disponible", true)
    .order("created_at", { ascending: false })
    .range(0, TAILLE_LOT - 1);

  const slides = annoncesHero ?? [];
  const initiales = (annoncesInitiales ?? []).map((a: any) => ({
    ...a,
    boutiques: Array.isArray(a.boutiques) ? a.boutiques[0] : a.boutiques,
  }));
  
  const total = count ?? 0;
  const decouverte = await getDecouverteVendeurs();

  return (
    <div className="flex min-h-screen flex-col bg-muted">
      <PublicHeader />
      {slides.length > 0 && <HeroSlideshow slides={slides} />}

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 pb-24 space-y-10">
        {decouverte.length > 0 && (
          <ScrollReveal delay={100}>
            <section className="px-4 py-8 sm:px-6">
              <div className="mb-6">
                <SectionBannerClient sectionKey="discoverSellers" lienVoirPlus="/recherche" fullBleed={true} />
              </div>
              <VendeursCarousel items={decouverte} />
            </section>
          </ScrollReveal>
        )}

        <PubliciteCarousel />
        <ExplorerServices />

        <ScrollReveal delay={100}>
          <section>
            <div className="mb-6">
              <SectionBannerClient sectionKey="recommended" lienVoirPlus="/recherche" fullBleed={true} />
            </div>
            <RecommandationsPerso />
          </section>
        </ScrollReveal>

        {top.length > 0 && (
          <ScrollReveal delay={100}>
            <section>
              <div className="mb-6">
                <SectionBannerClient sectionKey="mostDemanded" lienVoirPlus="/recherche?tri=popularite" fullBleed={true} />
              </div>
              <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
                {top.map((a: Annonce) => (
                  <AnnonceCard key={a.id} annonce={a} />
                ))}
              </div>
            </section>
          </ScrollReveal>
        )}

        <ScrollReveal delay={100}>
          <section>
            <div className="mb-6">
              <SectionBannerClient sectionKey="allProducts" total={total} lienVoirPlus="/recherche" fullBleed={true} />
            </div>
            {initiales.length === 0 ? (
              <p className="rounded-lg bg-card p-8 text-center text-sm text-muted-foreground">Aucun produit disponible pour le moment.</p>
            ) : (
              <AnnoncesInfiniteGrid initial={initiales} initialHasMore={total > initiales.length} />
            )}
          </section>
        </ScrollReveal>
        
        <CoupsDeCoeur />
        <RecherchesConnexes />
      </main>

      <PublicFooter />
    </div>
  );
}