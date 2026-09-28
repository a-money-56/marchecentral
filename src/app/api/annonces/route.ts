import { NextResponse } from "next/server";
import { createSupabaseServer } from "@/lib/supabase/server";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const offset = Math.max(0, parseInt(searchParams.get("offset") ?? "0", 10) || 0);
    const limit = Math.min(24, Math.max(1, parseInt(searchParams.get("limit") ?? "12", 10) || 12));

    const supabase = await createSupabaseServer();

    // CORRECTION : Ajout de { count: "exact" } pour que Supabase renvoie le vrai nombre total d'annonces
    const { data, error, count } = await supabase
      .from("annonces")
      .select("id, nom_produit, marque, photo_url, photos, categorie, prix_vente, boutiques(nom_public, adresse)", { count: "exact" })
      .eq("disponible", true)
      .order("created_at", { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) {
      console.error("❌ Erreur Supabase /api/annonces:", error);
      return NextResponse.json({ error: error.message, annonces: [], hasMore: false, total: 0 }, { status: 500 });
    }

    const total = count ?? 0;
    const annonces = data ?? [];

    return NextResponse.json({
      annonces,
      total,
      hasMore: offset + annonces.length < total,
    });
  } catch (err) {
    console.error("💥 Erreur critique /api/annonces:", err);
    return NextResponse.json({ error: "Erreur serveur", annonces: [], hasMore: false, total: 0 }, { status: 500 });
  }
}