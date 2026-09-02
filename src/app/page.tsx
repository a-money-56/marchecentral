import { PublicHeader } from "@/components/public-header";
import { PublicFooter } from "@/components/public-footer";
import { VendeursCarousel } from "@/components/vendeurs-carousel";
import { HeroSlideshow } from "@/components/hero-slideshow";
import { AnnoncesInfiniteGrid } from "@/components/annonces-infinite-grid";
import { RecommandationsPerso } from "@/components/recommandations-perso";
import { AnnonceCard } from "@/components/annonce-card";
import { PubliciteCarousel } from "@/components/publicite-carousel";
import { ScrollReveal } from "@/components/scroll-reveal"; // <-- NOUVEAU IMPORT
import { createSupabaseServer } from "@/lib/supabase/server";
import { getDecouverteVendeurs } from "@/modules/catalogue/decouverte-vendeurs";

type Annonce = {
  id: string;
  nom_produit: string;
  marque: string | null;
  photo_url: string | null;
  categorie: string;
  prix_vente: number;
  boutiques:
    | { nom_public: string | null; adresse: string | null }
    | { nom_public: string | null; adresse: string | null }[]
    | null;
};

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

  // Les plus demandés (jointure demandes via fonction SQL)
  const { data: topDemandes } = await supabase.rpc(
    "top_annonces_demandees",
    { n: 8 },
  );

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

  const top = (topDemandes ?? []).map((t: any) => ({
    id: t.id as string,
    nom_produit: t.nom_produit as string,
    marque: (t.marque as string | null) ?? null,
    photo_url: (t.photo_url as string | null) ?? null,
    categorie: t.categorie as string,
    prix_vente: Number(t.prix_vente),
    boutiques: {
      nom_public: (t.boutique_nom as string | null) ?? null,
      adresse: (t.boutique_adresse as string | null) ?? null,
    },
  }));

  return (
    <div className="flex min-h-screen flex-col bg-muted">
      <PublicHeader />

      {slides.length > 0 && <HeroSlideshow slides={slides} />}

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8">
        {/* 1. DÉCOUVERTE VENDEURS (Apparition au scroll) */}
        {decouverte.length > 0 && (
          <ScrollReveal delay={100}>
            <section className="mb-12">
              <div className="mb-6">
                <h2 className="text-2xl font-bold">Découvrez nos vendeurs</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Un produit de chaque boutique vérifiée de la plateforme
                </p>
              </div>
              <VendeursCarousel items={decouverte} />
            </section>
          </ScrollReveal>
        )}

        {/* 2. PANNEAU PUBLICITAIRE SPONSORISÉ (Déjà animé en interne, pas besoin de ScrollReveal) */}
        <PubliciteCarousel />

        {/* 3. PERSONNALISATION (Apparition au scroll) */}
        <ScrollReveal delay={100}>
          <RecommandationsPerso />
        </ScrollReveal>

        {/* 4. LES PLUS DEMANDÉS (Apparition au scroll) */}
        {top.length > 0 && (
          <ScrollReveal delay={100}>
            <section className="mb-12">
              <div className="mb-6">
                <h2 className="text-2xl font-bold">🔥 Les plus demandés</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Les produits qui génèrent le plus de demandes sur la plateforme
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
                {top.map((a: Annonce) => (
                  <AnnonceCard key={a.id} annonce={a} />
                ))}
              </div>
            </section>
          </ScrollReveal>
        )}

        {/* 5. TOUS LES PRODUITS (SCROLL INFINI - INTACT ET FONCTIONNEL) */}
        <ScrollReveal delay={100}>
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
        </ScrollReveal>
      </main>

      <PublicFooter />
    </div>
  );
}