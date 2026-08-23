import { NextResponse } from "next/server";
import { createSupabaseServer } from "@/lib/supabase/server";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const cats = (searchParams.get("cats") ?? "")
    .split(",")
    .map((c) => c.trim())
    .filter(Boolean)
    .slice(0, 5);
  const limit = Math.min(
    12,
    Math.max(1, parseInt(searchParams.get("limit") ?? "8", 10) || 8),
  );

  if (cats.length === 0) {
    return NextResponse.json({ annonces: [] });
  }

  const supabase = await createSupabaseServer();

  const { data, error } = await supabase
    .from("annonces")
    .select(
      "id, nom_produit, marque, photo_url, categorie, prix_vente, boutiques(nom_public, adresse)",
    )
    .eq("disponible", true)
    .in("categorie", cats)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ annonces: data ?? [] });
}