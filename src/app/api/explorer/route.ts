import { NextResponse } from "next/server";
import { createSupabaseServer } from "@/lib/supabase/server";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const offset = parseInt(searchParams.get("offset") ?? "0", 10);
    const limit = parseInt(searchParams.get("limit") ?? "12", 10);
    const q = searchParams.get("q")?.trim() ?? "";

    const supabase = await createSupabaseServer();

    let query = supabase
      .from("annonces")
      .select("id, nom_produit, marque, photo_url, photos, categorie, prix_vente, boutiques(nom_public, adresse)", { count: "exact" });

    // Filtrage par recherche
    if (q.length > 0) {
      const term = `%${q}%`;
      query = query.or(`nom_produit.ilike.${term},marque.ilike.${term},description.ilike.${term}`);
    }

    // Tri par date de création décroissante
    query = query.order("created_at", { ascending: false });

    const { data, count, error } = await query.range(offset, offset + limit - 1);

    if (error) {
      console.error("❌ Erreur Supabase dans /api/explorer:", error);
      return NextResponse.json({ error: error.message, annonces: [], hasMore: false, total: 0 }, { status: 500 });
    }

    console.log(`✅ /api/explorer a retourné ${data?.length || 0} annonces.`);

    return NextResponse.json({
      annonces: data ?? [],
      hasMore: (count ?? 0) > offset + limit,
      total: count ?? 0,
    });
  } catch (err) {
    console.error("💥 Erreur critique dans /api/explorer:", err);
    return NextResponse.json({ error: "Erreur serveur interne", annonces: [], hasMore: false, total: 0 }, { status: 500 });
  }
}