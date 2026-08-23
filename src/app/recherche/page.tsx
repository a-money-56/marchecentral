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

type Props = {
  searchParams: Promise<{
    q?: string;
    categorie?: string;
    prix_min?: string;
    prix_max?: string;
    tri?: string;
  }>;
};

const selectClass =
  "h-9 w-full rounded-md border border-input bg-background px-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring";

export default async function RecherchePage({ searchParams }: Props) {
  const { q, categorie, prix_min, prix_max, tri } = await searchParams;
  const supabase = await createSupabaseServer();
  const admin = createSupabaseAdmin();

  // Catégories distinctes (pour le filtre)
  const { data: rowsCategories } = await supabase
    .from("annonces")
    .select("categorie")
    .eq("disponible", true);

  const listeCategories = Array.from(
    new Set((rowsCategories ?? []).map((r) => r.categorie).filter(Boolean)),
  ).sort();

  // Requête principale avec filtres dynamiques
  let query = supabase
    .from("annonces")
    .select(
      "id, nom_produit, marque, photo_url, categorie, prix_vente, boutiques(nom_public, adresse)",
    )
    .eq("disponible", true);

  if (q && q.trim().length > 0) {
    const term = `%${q.trim()}%`;
    query = query.or(
      `nom_produit.ilike.${term},marque.ilike.${term},description.ilike.${term}`,
    );
  }

  if (categorie && categorie !== "toutes") {
    query = query.eq("categorie", categorie);
  }

  const min = parseInt(prix_min ?? "", 10);
  if (!Number.isNaN(min)) query = query.gte("prix_vente", min);

  const max = parseInt(prix_max ?? "", 10);
  if (!Number.isNaN(max)) query = query.lte("prix_vente", max);

  // Tri
  const ordered =
    tri === "prix_asc"
      ? query.order("prix_vente", { ascending: true })
      : tri === "prix_desc"
        ? query.order("prix_vente", { ascending: false })
        : query.order("created_at", { ascending: false });

  const { data: annonces } = await ordered.limit(50);
  const list = annonces ?? [];

  // Recherche dans les boutiques vérifiées (RLS §5.5/§7)
  const { data: boutiques } =
    q && q.trim().length > 0
      ? await admin
          .from("boutiques")
          .select("id, nom_public, adresse, utilisateurs(verifie)")
          .eq("utilisateurs.verifie", true)
          .ilike("nom_public", `%${q.trim()}%`)
          .limit(5)
      : { data: [] };
      
    
  const boutiquesList = (boutiques ?? []).filter((b) => {
    const util = Array.isArray(b.utilisateurs)
      ? b.utilisateurs[0]
      : b.utilisateurs;
    return util?.verifie === true;
  });

  const filtresActifs = Boolean(
    (q && q.trim()) ||
      (categorie && categorie !== "toutes") ||
      prix_min ||
      prix_max,
  );

  return (
    <div className="flex min-h-screen flex-col bg-muted">
      <PublicHeader />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8">
        {/* Filtres avancés */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <form
              method="GET"
              action="/recherche"
              className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6"
            >
              <div className="sm:col-span-2 lg:col-span-2">
                <Label htmlFor="q">Recherche</Label>
                <Input
                  id="q"
                  type="search"
                  name="q"
                  defaultValue={q ?? ""}
                  placeholder="Produit, marque, boutique…"
                />
              </div>

              <div>
                <Label htmlFor="categorie">Catégorie</Label>
                <select
                  id="categorie"
                  name="categorie"
                  defaultValue={categorie ?? "toutes"}
                  className={selectClass}
                >
                  <option value="toutes">Toutes</option>
                  {listeCategories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <Label htmlFor="prix_min">Prix min (FCFA)</Label>
                <Input
                  id="prix_min"
                  type="number"
                  name="prix_min"
                  min={0}
                  defaultValue={prix_min ?? ""}
                  placeholder="0"
                />
              </div>

              <div>
                <Label htmlFor="prix_max">Prix max (FCFA)</Label>
                <Input
                  id="prix_max"
                  type="number"
                  name="prix_max"
                  min={0}
                  defaultValue={prix_max ?? ""}
                  placeholder="500 000"
                />
              </div>

              <div>
                <Label htmlFor="tri">Trier par</Label>
                <select
                  id="tri"
                  name="tri"
                  defaultValue={tri ?? "recent"}
                  className={selectClass}
                >
                  <option value="recent">Plus récents</option>
                  <option value="prix_asc">Prix croissant</option>
                  <option value="prix_desc">Prix décroissant</option>
                </select>
              </div>

              <div className="flex items-end gap-3 sm:col-span-2 lg:col-span-6">
                <Button type="submit">Appliquer les filtres</Button>
                {filtresActifs && (
                  <a
                    href="/recherche"
                    className="pb-2 text-sm text-muted-foreground hover:text-foreground"
                  >
                    Réinitialiser
                  </a>
                )}
              </div>
            </form>
          </CardContent>
        </Card>

        <p className="mb-4 text-sm text-muted-foreground">
          {list.length} résultat{list.length > 1 ? "s" : ""} trouvé
          {list.length > 1 ? "s" : ""}
          {q ? ` pour « ${q} »` : ""}
          {categorie && categorie !== "toutes" ? ` dans « ${categorie} »` : ""}
        </p>

        {/* Boutiques correspondantes */}
        {boutiquesList.length > 0 && (
          <div className="mb-6 rounded-lg border border-primary/20 bg-primary/5 p-4">
            <h3 className="mb-3 text-base font-semibold text-primary">
              Boutiques correspondantes ({boutiquesList.length})
            </h3>
            <div className="grid gap-3 sm:grid-cols-2">
              {boutiquesList.map((b) => (
                <Link
                  key={b.id}
                  href={`/boutique/${b.id}`}
                  className="flex items-center gap-3 rounded-lg border border-border bg-card p-3 transition-colors hover:border-primary hover:shadow-md"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-base font-bold text-primary">
                    {b.nom_public.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">
                      {b.nom_public}
                    </p>
                    {b.adresse && (
                      <p className="truncate text-xs text-muted-foreground">
                        {b.adresse}
                      </p>
                    )}
                  </div>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-4 w-4 shrink-0 text-muted-foreground"
                  >
                    <path d="m9 18 6-6-6-6" />
                  </svg>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Grille produits OU message vide */}
        {list.length === 0 && boutiquesList.length === 0 ? (
          <div className="rounded-md bg-card p-8 text-center text-sm text-muted-foreground">
            Aucun vendeur ne possède ce produit pour le moment.
            {filtresActifs && " Essayez d'élargir vos filtres."}
          </div>
        ) : list.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
            {list.map((a) => (
              <AnnonceCard key={a.id} annonce={a} termeRecherche={q ?? null} />
            ))}
          </div>
        ) : null}
      </main>
      <PublicFooter />
    </div>
  );
}