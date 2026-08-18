import { AnnonceCard } from "@/components/annonce-card";
import { PublicHeader } from "@/components/public-header";
import { createSupabaseServer } from "@/lib/supabase/server";

type Props = { searchParams: Promise<{ q?: string }> };

export default async function RecherchePage({ searchParams }: Props) {
  const { q } = await searchParams;
  const supabase = await createSupabaseServer();

  let query = supabase
    .from("annonces")
    .select(
      "id, nom_produit, marque, photo_url, categorie, prix_vente, boutiques(nom_public)",
    )
    .eq("disponible", true)
    .order("created_at", { ascending: false })
    .limit(50);

  if (q && q.trim().length > 0) {
    const term = `%${q.trim()}%`;
    query = query.or(
      `nom_produit.ilike.${term},marque.ilike.${term},description.ilike.${term}`,
    );
  }

  const { data: annonces } = await query;
  const list = annonces ?? [];

  return (
    <div className="min-h-screen bg-muted">
      <PublicHeader />
      <main className="mx-auto max-w-5xl px-4 py-8">
        <p className="mb-4 text-sm text-muted-foreground">
          {list.length} résultat{list.length > 1 ? "s" : ""} trouvé
          {list.length > 1 ? "s" : ""}
          {q ? ` pour « ${q} »` : ""}
        </p>
        {list.length === 0 ? (
          <div className="rounded-md bg-card p-8 text-center text-sm text-muted-foreground">
            Aucun vendeur ne possède ce produit pour le moment.
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
            {list.map((a) => (
<AnnonceCard key={a.id} annonce={a} termeRecherche={q ?? null} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}