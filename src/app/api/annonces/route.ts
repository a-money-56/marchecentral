import { NextResponse } from "next/server";
import { createSupabaseServer } from "@/lib/supabase/server";

/**
 * Pagination des annonces publiques (scroll infini de l'accueil).
 * RLS via createSupabaseServer → vendeurs vérifiés uniquement (§5.5/§7).
 * Jamais prix_fournisseur dans la réponse (§2/§4).
 */
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const offset = Math.max(0, parseInt(searchParams.get("offset") ?? "0", 10) || 0);
  const limit = Math.min(24, Math.max(1, parseInt(searchParams.get("limit") ?? "12", 10) || 12));

  const supabase = await createSupabaseServer();

  const { data, error, count } = await supabase
    .from("annonces")
    .select(
      "id, nom_produit, marque, photo_url, categorie, prix_vente, boutiques(nom_public, adresse)",
      { count: "exact" },
    )
    .eq("disponible", true)
    .order("created_at", { ascending: false })
    .range(offset, offset + limit - 1);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const total = count ?? 0;
  const annonces = data ?? [];

  return NextResponse.json({
    annonces,
    total,
    hasMore: offset + annonces.length < total,
  });
}