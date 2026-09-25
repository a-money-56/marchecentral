import { NextResponse } from "next/server";
import { createSupabaseServer } from "@/lib/supabase/server";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const offset = parseInt(searchParams.get("offset") ?? "0", 10);
  const limit = parseInt(searchParams.get("limit") ?? "12", 10);
  const q = searchParams.get("q")?.trim() ?? "";

  const supabase = await createSupabaseServer();

  let query = supabase
    .from("annonces")
    .select("id, nom_produit, marque, photo_url, photos, categorie, prix_vente, boutiques(nom_public, adresse)", { count: "exact" })
    .eq("disponible", true);

  // Filtrage par recherche
  if (q.length > 0) {
    const term = `%${q}%`;
    query = query.or(`nom_produit.ilike.${term},marque.ilike.${term},description.ilike.${term}`);
  }

  // Tri aléatoire si pas de recherche (pour l'effet "book" à chaque ouverture)
  // Note: Supabase ne supporte pas .random() natif, on utilise un order par created_at desc ou on mélange côté client.
  // Ici, on order par created_at desc pour la performance, le mélange se fera côté client dans le composant.
  query = query.order("created_at", { ascending: false });

  const { data, count, error } = await query.range(offset, offset + limit - 1);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    annonces: data ?? [],
    hasMore: (count ?? 0) > offset + limit,
    total: count ?? 0,
  });
}