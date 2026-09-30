import Link from "next/link";
import { PublicHeader } from "@/components/public-header";
import { PublicFooter } from "@/components/public-footer";
import { createSupabaseServer } from "@/lib/supabase/server";
import { createSupabaseAdmin } from "@/lib/supabase/admin";
import { X, SlidersHorizontal, Search, ChevronDown } from "lucide-react";
import { SearchInfiniteGrid } from "@/components/search-infinite-grid";

type Props = {
  searchParams: Promise<{ q?: string; categorie?: string; prix_min?: string; prix_max?: string; tri?: string }>;
};

export default async function RecherchePage({ searchParams }: Props) {
  const { q, categorie, prix_min, prix_max, tri } = await searchParams;
  const supabase = await createSupabaseServer();
  const admin = createSupabaseAdmin();
  const searchQuery = q ? q.trim() : "";

  // 1. Catégories pour le filtre
  const { data: rowsCategories } = await supabase.from("annonces").select("categorie").eq("disponible", true);
  const listeCategories = Array.from(new Set((rowsCategories ?? []).map((r: any) => r.categorie).filter(Boolean))).sort();

  // 2. Recherche des BOUTIQUES
  let boutiquesList: any[] = [];
  if (searchQuery.length > 0) {
    const { data: boutiquesData } = await admin.from("boutiques").select("id, nom_public, adresse").ilike("nom_public", `%${searchQuery}%`).limit(5);
    boutiquesList = boutiquesData || [];
  }

  // 3. Recherche des ANNONCES (Logique multi-mots)
  let query = supabase.from("annonces").select("id, nom_produit, marque, photo_url, photos, categorie, prix_vente, boutiques(nom_public, adresse)", { count: "exact" }).eq("disponible", true);

  if (searchQuery.length > 0) {
    const words = searchQuery.split(/\s+/).filter(w => w.length > 0);
    const orConditions = words.map(word => `nom_produit.ilike.%${word}%,marque.ilike.%${word}%,description.ilike.%${word}%`).join(',');
    query = query.or(orConditions);
  }

  if (categorie && categorie !== "toutes") query = query.eq("categorie", categorie);
  const min = parseInt(prix_min ?? "", 10);
  if (!Number.isNaN(min)) query = query.gte("prix_vente", min);
  const max = parseInt(prix_max ?? "", 10);
  if (!Number.isNaN(max)) query = query.lte("prix_vente", max);

  const ordered = tri === "prix_asc" ? query.order("prix_vente", { ascending: true })
    : tri === "prix_desc" ? query.order("prix_vente", { ascending: false })
    : query.order("created_at", { ascending: false });

  const { data: annonces, count } = await ordered.range(0, 23);
  const list = annonces ?? [];
  const total = count ?? 0;

  const filtresActifs = Boolean(searchQuery || (categorie && categorie !== "toutes") || prix_min || prix_max);

  return (
    <div className="flex min-h-screen flex-col bg-muted">
      <PublicHeader />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:py-8">
        
        {/* En-tête de page */}
        <div className="mb-6">
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">{searchQuery ? `Résultats pour "${searchQuery}"` : "Recherche"}</h1>
          <p className="text-sm text-muted-foreground mt-1">{total + boutiquesList.length} résultat{(total + boutiquesList.length) !== 1 ? "s" : ""} trouvé{(total + boutiquesList.length) !== 1 ? "s" : ""}</p>
        </div>

        {/* NOUVELLE BARRE DE FILTRES MODERNE (Sur une ligne sur PC) */}
        <div className="mb-6 bg-white rounded-2xl shadow-sm border border-slate-200 p-2 md:p-3">
          <form method="GET" action="/recherche" className="flex flex-col md:flex-row items-stretch md:items-center gap-2">
            
            {/* Recherche */}
            <div className="relative flex-1 min-w-0">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                name="q"
                defaultValue={q ?? ""}
                placeholder="Rechercher un produit, une marque..."
                className="w-full h-10 pl-9 pr-3 rounded-lg border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
              />
            </div>

            {/* Catégorie */}
            <div className="relative w-full md:w-48">
              <select name="categorie" defaultValue={categorie ?? "toutes"} className="w-full h-10 pl-3 pr-8 rounded-lg border border-slate-200 bg-slate-50 text-sm appearance-none focus:outline-none focus:ring-2 focus:ring-primary/20 cursor-pointer">
                <option value="toutes">Toutes catégories</option>
                {listeCategories.map((c: any) => (<option key={c} value={c}>{c}</option>))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
            </div>

            {/* Tri */}
            <div className="relative w-full md:w-40">
              <select name="tri" defaultValue={tri ?? "recent"} className="w-full h-10 pl-3 pr-8 rounded-lg border border-slate-200 bg-slate-50 text-sm appearance-none focus:outline-none focus:ring-2 focus:ring-primary/20 cursor-pointer">
                <option value="recent">Plus récents</option>
                <option value="prix_asc">Prix croissant</option>
                <option value="prix_desc">Prix décroissant</option>
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
            </div>

            {/* Prix Min/Max (Compact) */}
            <div className="flex items-center gap-1 w-full md:w-auto">
              <input name="prix_min" type="number" defaultValue={prix_min ?? ""} placeholder="Min" className="w-full md:w-20 h-10 px-2 rounded-lg border border-slate-200 bg-slate-50 text-sm text-center focus:outline-none focus:ring-2 focus:ring-primary/20" />
              <span className="text-slate-400 hidden sm:inline">-</span>
              <input name="prix_max" type="number" defaultValue={prix_max ?? ""} placeholder="Max" className="w-full md:w-20 h-10 px-2 rounded-lg border border-slate-200 bg-slate-50 text-sm text-center focus:outline-none focus:ring-2 focus:ring-primary/20" />
            </div>

            {/* Boutons d'action */}
            <div className="flex items-center gap-2 w-full md:w-auto justify-end">
              <button type="submit" className="h-10 px-4 rounded-lg bg-primary text-white text-sm font-semibold hover:bg-primary/90 transition-colors flex items-center gap-2 shadow-sm">
                <SlidersHorizontal className="h-4 w-4" /> <span className="hidden sm:inline">Filtrer</span>
              </button>
              {filtresActifs && (
                <Link href="/recherche" className="h-10 w-10 flex items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-red-50 hover:text-red-500 hover:border-red-200 transition-colors" title="Réinitialiser">
                  <X className="h-4 w-4" />
                </Link>
              )}
            </div>
          </form>
        </div>

        {/* Boutiques correspondantes */}
        {boutiquesList.length > 0 && (
          <div className="mb-8 rounded-xl border-2 border-primary/20 bg-gradient-to-r from-primary/5 to-emerald-500/5 p-5 shadow-sm">
            <h3 className="mb-4 text-lg font-bold text-primary">🏪 Boutiques correspondantes ({boutiquesList.length})</h3>
            <div className="grid gap-3 sm:grid-cols-2">
              {boutiquesList.map((b: any) => (
                <Link key={b.id} href={`/boutique/${b.id}`} className="group flex items-center gap-4 rounded-xl border border-border bg-card p-4 transition-all hover:border-primary hover:shadow-md">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary text-base font-bold text-white">{b.nom_public.charAt(0).toUpperCase()}</div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-base font-bold text-foreground group-hover:text-primary">{b.nom_public}</p>
                    {b.adresse && <p className="truncate text-xs text-muted-foreground mt-0.5">{b.adresse}</p>}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Grille produits OU message vide */}
        {list.length === 0 && boutiquesList.length === 0 ? (
          <div className="rounded-xl border border-border bg-card p-12 text-center shadow-sm">
            <h3 className="text-lg font-semibold text-foreground mb-2">Aucun résultat pour « {searchQuery || "votre recherche"} »</h3>
            <p className="text-sm text-muted-foreground">Essayez d'élargir vos filtres ou de modifier vos critères.</p>
          </div>
        ) : list.length > 0 ? (
          <SearchInfiniteGrid 
            initial={list} 
            initialHasMore={total > list.length} 
            total={total}
            searchParams={{ q, categorie, prix_min, prix_max, tri }}
            termeRecherche={searchQuery}
          />
        ) : null}
      </main>
      <PublicFooter />
    </div>
  );
}