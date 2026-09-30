import { PublicHeader } from "@/components/public-header";
import { PublicFooter } from "@/components/public-footer";
import { VendeursCarousel } from "@/components/vendeurs-carousel";
import { HeroSlideshow } from "@/components/hero-slideshow";
import { AnnoncesInfiniteGrid } from "@/components/annonces-infinite-grid";
import { PubliciteCarousel } from "@/components/publicite-carousel";
import { ScrollReveal } from "@/components/scroll-reveal";
import { SectionBannerClient } from "@/components/section-banner-client";
import { createSupabaseServer } from "@/lib/supabase/server";
import { getDecouverteVendeurs } from "@/modules/catalogue/decouverte-vendeurs";
import { CoupsDeCoeur } from "@/components/coups-de-coeur";
import { RecherchesConnexes } from "@/components/recherches-connexes";
import { cookies } from "next/headers";
import { SwipeExplorer } from "@/components/swipe-explorer";
import { CategoryShowcaseSection } from "@/components/category-showcase-section";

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

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const supabase = await createSupabaseServer();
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

  // 2. Tous les produits (Grille infinie)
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
  const titleAllProducts = lang === 'fr' ? "Tous les produits" : "All products";

  // 3. Définition des catégories à afficher
  // ⚠️ IMPORTANT : Le champ 'slug' doit correspondre EXACTEMENT à la valeur dans la colonne 'categorie' de ta table 'annonces'
  const categoriesToFetch = [
    { 
      title: "Quincaillerie et fournitures industrielles", 
      slug: "Quincaillerie et fournitures industrielles", 
      banner: "https://images.unsplash.com/photo-1530124566582-a618bc2615dc?auto=format&fit=crop&q=80&w=1200&h=300" 
    },
    { 
      title: "Informatique et high tech", 
      slug: "Informatique & High-tech", 
      banner: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&q=80&w=1200&h=300" 
    },
    { 
      title: "Bureau et maison", 
      slug: "Bureau et maison", 
      banner: "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=1200&h=300" 
    },
    { 
      title: "Vêtements et accessoires", 
      slug: "Vêtements & Accessoires", 
      banner: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&q=80&w=1200&h=300" 
    },
  ];

  // Récupération des 16 produits les plus récents pour chaque catégorie
  const categorySections = await Promise.all(
    categoriesToFetch.map(async (cat) => {
      const { data } = await supabase
        .from("annonces")
        .select("id, nom_produit, marque, photo_url, photos, categorie, prix_vente, boutiques(nom_public, adresse)")
        .eq("disponible", true)
        .eq("categorie", cat.slug) // Filtre exact sur la catégorie
        .order("created_at", { ascending: false })
        .limit(16);
      
      const processedData = (data ?? []).map((a: any) => ({
        ...a,
        boutiques: Array.isArray(a.boutiques) ? a.boutiques[0] : a.boutiques,
      }));

      return { ...cat, annonces: processedData };
    })
  );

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

        {/* NOUVELLES SECTIONS PAR CATÉGORIE */}
        {categorySections.map((section, index) => (
          <ScrollReveal key={section.title} delay={100 + index * 100}>
            <CategoryShowcaseSection 
              title={section.title}
              searchSlug={section.slug}
              bannerUrl={section.banner}
              annonces={section.annonces}
            />
          </ScrollReveal>
        ))}

        {/* SECTION "TOUS LES PRODUITS" */}
        <ScrollReveal delay={100}>
          <section>
            <div className="mb-6">
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900">{titleAllProducts}</h2>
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