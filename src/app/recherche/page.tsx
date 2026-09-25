import Link from "next/link";
import { AnnonceCard } from "@/components/annonce-card";
import { PublicHeader } from "@/components/public-header";
import { PublicFooter } from "@/components/public-footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createSupabaseServer } from "@/lib/supabase/server";
import { createSupabaseAdmin } from "@/lib/supabase/admin";
import { X, SlidersHorizontal } from "lucide-react";

type Props = {
  searchParams: Promise<{
    q?: string;
    categorie?: string;
    prix_min?: string;
    prix_max?: string;
    tri?: string;
  }>;
};

const selectClass = "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20 transition-all";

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
    const { data: boutiquesData } = await admin
      .from("boutiques")
      .select("id, nom_public, adresse, utilisateurs!inner(verifie)")
      .ilike("nom_public", `%${searchQuery}%`)
      .limit(5);
    boutiquesList = boutiquesData || [];
  }

  // 3. Recherche des ANNONCES
  let query = supabase
    .from("annonces")
.select("id, nom_produit, marque, photo_url, photos, categorie, prix_vente, boutiques(nom_public, adresse)")
    .eq("disponible", true);

  if (searchQuery.length > 0) {
    const term = `%${searchQuery}%`;
    query = query.or(`nom_produit.ilike.${term},marque.ilike.${term},description.ilike.${term}`);
  }

  if (categorie && categorie !== "toutes") query = query.eq("categorie", categorie);

  const min = parseInt(prix_min ?? "", 10);
  if (!Number.isNaN(min)) query = query.gte("prix_vente", min);

  const max = parseInt(prix_max ?? "", 10);
  if (!Number.isNaN(max)) query = query.lte("prix_vente", max);

  const ordered = tri === "prix_asc"
    ? query.order("prix_vente", { ascending: true })
    : tri === "prix_desc"
      ? query.order("prix_vente", { ascending: false })
      : query.order("created_at", { ascending: false });

  const { data: annonces } = await ordered.limit(50);
  const list = annonces ?? [];

  const filtresActifs = Boolean(searchQuery || (categorie && categorie !== "toutes") || prix_min || prix_max);

  return (
    <div className="flex min-h-screen flex-col bg-muted">
      <PublicHeader />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:py-8">
        
        {/* Titre de la page */}
        <div className="mb-6">
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">
            {searchQuery ? `Résultats pour "${searchQuery}"` : "Recherche"}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {list.length + boutiquesList.length} résultat{(list.length + boutiquesList.length) !== 1 ? "s" : ""} trouvé{(list.length + boutiquesList.length) !== 1 ? "s" : ""}
          </p>
        </div>

        {/* Filtres avancés — Style Alibaba optimisé */}
        <Card className="mb-6 border-border/60 shadow-md">
          <CardContent className="pt-6">
            <form method="GET" action="/recherche" className="space-y-4">
              
              {/* Ligne 1 : Recherche + Catégorie */}
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div className="sm:col-span-2">
                  <Label htmlFor="q" className="text-xs font-semibold text-muted-foreground mb-1.5 block">
                    🔍 Recherche
                  </Label>
                  <Input 
                    id="q" 
                    type="search" 
                    name="q" 
                    defaultValue={q ?? ""} 
                    placeholder="Produit, marque, boutique…" 
                    className="h-11 text-base"
                  />
                </div>
                <div>
                  <Label htmlFor="categorie" className="text-xs font-semibold text-muted-foreground mb-1.5 block">
                    📂 Catégorie
                  </Label>
                  <select id="categorie" name="categorie" defaultValue={categorie ?? "toutes"} className={selectClass}>
                    <option value="toutes">Toutes catégories</option>
                    {listeCategories.map((c: any) => (<option key={c} value={c}>{c}</option>))}
                  </select>
                </div>
              </div>

              {/* Ligne 2 : Prix Min/Max côte à côte (Style Alibaba) */}
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <Label htmlFor="prix_min" className="text-xs font-semibold text-muted-foreground mb-1.5 block">
                    💰 Prix min
                  </Label>
                  <div className="relative">
                    <Input 
                      id="prix_min" 
                      type="number" 
                      name="prix_min" 
                      min={0} 
                      defaultValue={prix_min ?? ""} 
                      placeholder="0"
                      className="h-11 pr-16 font-medium"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-muted-foreground">
                      FCFA
                    </span>
                  </div>
                </div>
                <div>
                  <Label htmlFor="prix_max" className="text-xs font-semibold text-muted-foreground mb-1.5 block">
                    💰 Prix max
                  </Label>
                  <div className="relative">
                    <Input 
                      id="prix_max" 
                      type="number" 
                      name="prix_max" 
                      min={0} 
                      defaultValue={prix_max ?? ""} 
                      placeholder="500 000"
                      className="h-11 pr-16 font-medium"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-muted-foreground">
                      FCFA
                    </span>
                  </div>
                </div>
                <div>
                  <Label htmlFor="tri" className="text-xs font-semibold text-muted-foreground mb-1.5 block">
                    🔄 Trier par
                  </Label>
                  <select id="tri" name="tri" defaultValue={tri ?? "recent"} className={selectClass}>
                    <option value="recent">📅 Plus récents</option>
                    <option value="prix_asc">💵 Prix croissant</option>
                    <option value="prix_desc"> Prix décroissant</option>
                  </select>
                </div>
                
                {/* Boutons d'action (Style Alibaba) */}
                <div className="flex items-end gap-2">
                  <Button type="submit" className="flex-1 h-11 bg-primary hover:bg-primary/90 font-semibold text-base shadow-md hover:shadow-lg transition-all">
                    <SlidersHorizontal className="h-4 w-4 mr-2 hidden sm:inline" />
                    Appliquer
                  </Button>
                  {filtresActifs && (
                    <Link 
                      href="/recherche" 
                      className="flex h-11 items-center justify-center rounded-lg border-2 border-muted-foreground/30 bg-background px-4 text-sm font-semibold text-muted-foreground hover:bg-muted hover:text-foreground hover:border-muted-foreground/50 transition-all"
                      title="Réinitialiser les filtres"
                    >
                      <X className="h-5 w-5" />
                    </Link>
                  )}
                </div>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Boutiques correspondantes */}
        {boutiquesList.length > 0 && (
          <div className="mb-8 rounded-xl border-2 border-primary/20 bg-gradient-to-r from-primary/5 to-emerald-500/5 p-5 shadow-sm">
            <h3 className="mb-4 text-lg font-bold text-primary flex items-center gap-2">
              🏪 Boutiques correspondantes ({boutiquesList.length})
            </h3>
            <div className="grid gap-3 sm:grid-cols-2">
              {boutiquesList.map((b: any) => (
                <Link key={b.id} href={`/boutique/${b.id}`} className="group flex items-center gap-4 rounded-xl border border-border bg-card p-4 transition-all hover:border-primary hover:shadow-md hover:-translate-y-0.5">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-emerald-600 text-base font-bold text-white shadow-sm">
                    {b.nom_public.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-base font-bold text-foreground group-hover:text-primary transition-colors">{b.nom_public}</p>
                    {b.adresse && <p className="truncate text-xs text-muted-foreground mt-0.5">{b.adresse}</p>}
                  </div>
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5 shrink-0 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all"><path d="m9 18 6-6-6-6" /></svg>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Grille produits OU message vide */}
        {list.length === 0 && boutiquesList.length === 0 ? (
          <div className="rounded-xl border border-border bg-card p-12 text-center shadow-sm">
            <div className="mb-4 flex justify-center">
              <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center">
                <X className="h-8 w-8 text-muted-foreground" />
              </div>
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">
              Aucun résultat pour « {searchQuery || "votre recherche"} »
            </h3>
            <p className="text-sm text-muted-foreground max-w-md mx-auto">
              {filtresActifs 
                ? "Essayez d'élargir vos filtres ou de modifier vos critères de recherche."
                : "Essayez avec d'autres mots-clés ou catégories."}
            </p>
            {filtresActifs && (
              <Link href="/recherche" className="inline-flex mt-4 items-center gap-2 text-sm font-medium text-primary hover:underline">
                <X className="h-4 w-4" />
                Réinitialiser les filtres
              </Link>
            )}
          </div>
        ) : list.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
            {list.map((a: any) => (
              <AnnonceCard key={a.id} annonce={a} termeRecherche={searchQuery} />
            ))}
          </div>
        ) : null}
      </main>
      <PublicFooter />
    </div>
  );
}