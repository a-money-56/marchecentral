import { PublicHeader } from "@/components/public-header";
import { PublicFooter } from "@/components/public-footer";
import { VendeursCarousel } from "@/components/vendeurs-carousel";
import { HeroSlideshow } from "@/components/hero-slideshow";
import { AnnoncesInfiniteGrid } from "@/components/annonces-infinite-grid";
import { RecommandationsPerso } from "@/components/recommandations-perso";
import { PubliciteCarousel } from "@/components/publicite-carousel";
import { ScrollReveal } from "@/components/scroll-reveal";
import { SectionBannerClient } from "@/components/section-banner-client";
import { createSupabaseServer } from "@/lib/supabase/server";
import { getDecouverteVendeurs } from "@/modules/catalogue/decouverte-vendeurs";
import { CoupsDeCoeur } from "@/components/coups-de-coeur";
import { RecherchesConnexes } from "@/components/recherches-connexes";
import { ExplorerServices } from "@/components/explorer-services";
import { HorizontalProductScroll } from "@/components/horizontal-product-scroll";
import { cookies } from "next/headers";
import { SwipeExplorer } from "@/components/swipe-explorer";

type BoutiqueInfo = { nom_public: string | null; adresse: string | null };

type Annonce = {
  id: string;
  nom_produit: string;
  marque: string | null;
  photo_url: string | null;
  photos?: string[] | string | null;
  categorie: string;
  prix_vente: number;
  boutiques: BoutiqueInfo[] | BoutiqueInfo | null;
};

const TAILLE_LOT = 12;

// Force le rendu dynamique pour garantir l'aléatoire à chaque F5
export const dynamic = 'force-dynamic';

function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export default async function HomePage() {
  const supabase = await createSupabaseServer();
  
  // Lecture de la langue pour traduire les titres côté serveur
  const cookieStore = await cookies();
  const lang = (cookieStore.get("marchecentral_lang")?.value as 'fr' | 'en') || 'fr';

  // 1. Hero Slideshow
  const { data: annoncesHero } = await supabase
    .from("annonces")
    .select("id, nom_produit, photo_url, photos, categorie, prix_vente")
    .eq("disponible", true)
    .not("photo_url", "is", null)
    .order("created_at", { ascending: false })
    .limit(4);

  // 2. Les plus demandés
  const { data: topDemandes } = await supabase.rpc("top_annonces_demandees", { n: 8 });
  
  let top: Annonce[] = [];
  if (topDemandes && topDemandes.length > 0) {
    const ids = topDemandes.map((t: any) => t.id);
    const { data: annoncesCompletes } = await supabase
      .from("annonces")
      .select("id, nom_produit, marque, photo_url, photos, categorie, prix_vente, boutiques(nom_public, adresse)")
      .in("id", ids);
    
    if (annoncesCompletes) {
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
  
  // Mélange aléatoire de la première batch de "Tous les produits"
  const initialesShuffled = shuffleArray(initiales);
  
  const total = count ?? 0;
  const decouverte = await getDecouverteVendeurs();

  // Titres traduits selon la langue
  const titleMostDemanded = lang === 'fr' ? "Les plus demandés" : "Most demanded";
  const subtitleMostDemanded = lang === 'fr' ? "Les produits qui génèrent le plus de demandes" : "Products generating the most requests";
  const titleAllProducts = lang === 'fr' ? "Tous les produits" : "All products";
  const subtitleAllProducts = lang === 'fr' ? `${total} produits disponibles — faites défiler pour charger la suite` : `${total} products available — scroll to load more`;

  return (
    <div className="flex min-h-screen flex-col bg-muted">
      <PublicHeader />
      <SwipeExplorer />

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
          <RecommandationsPerso />
        </ScrollReveal>

        {/* SECTION "LES PLUS DEMANDÉS" : Scroll horizontal + Titres traduits */}
        {top.length > 0 && (
          <ScrollReveal delay={100}>
            <HorizontalProductScroll 
              title={titleMostDemanded}
              subtitle={subtitleMostDemanded}
              voirPlusLink="/recherche?tri=popularite"
              annonces={top}
            />
          </ScrollReveal>
        )}

        {/* SECTION "TOUS LES PRODUITS" : Grille infinie + Titres traduits + Aléatoire */}
        <ScrollReveal delay={100}>
          <section>
            <div className="mb-6">
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900">{titleAllProducts}</h2>
              <p className="text-sm text-slate-500 mt-1">{subtitleAllProducts}</p>
            </div>
            {initialesShuffled.length === 0 ? (
              <p className="rounded-lg bg-card p-8 text-center text-sm text-muted-foreground">Aucun produit disponible pour le moment.</p>
            ) : (
              <AnnoncesInfiniteGrid initial={initialesShuffled} initialHasMore={total > initialesShuffled.length} />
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