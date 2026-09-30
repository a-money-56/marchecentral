import { NextResponse } from "next/server";
import { createSupabaseServer } from "@/lib/supabase/server";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const offset = Math.max(0, parseInt(searchParams.get("offset") ?? "0", 10) || 0);
    const limit = Math.min(50, Math.max(1, parseInt(searchParams.get("limit") ?? "24", 10) || 24));
    
    const q = searchParams.get("q")?.trim() ?? "";
    const categorie = searchParams.get("categorie") ?? "";
    const prix_min = searchParams.get("prix_min") ?? "";
    const prix_max = searchParams.get("prix_max") ?? "";
    const tri = searchParams.get("tri") ?? "recent";

    const supabase = await createSupabaseServer();

    let query = supabase
      .from("annonces")
      .select("id, nom_produit, marque, photo_url, photos, categorie, prix_vente, boutiques(nom_public, adresse)", { count: "exact" })
      .eq("disponible", true);

    // 1. Recherche multi-mots intelligente (OR)
    if (q.length > 0) {
      const words = q.split(/\s+/).filter(w => w.length > 0);
      const orConditions = words.flatMap(word => [
        `nom_produit.ilike.%${word}%`,
        `marque.ilike.%${word}%`,
        `description.ilike.%${word}%`
      ]);
      query = query.or(orConditions.join(','));
    }

    // 2. Filtres
    if (categorie && categorie !== "toutes") {
      query = query.eq("categorie", categorie);
    }

    const min = parseInt(prix_min ?? "", 10);
    if (!Number.isNaN(min)) query = query.gte("prix_vente", min);

    const max = parseInt(prix_max ?? "", 10);
    if (!Number.isNaN(max)) query = query.lte("prix_vente", max);

    // 3. Tri
    if (tri === "prix_asc") {
      query = query.order("prix_vente", { ascending: true });
    } else if (tri === "prix_desc") {
      query = query.order("prix_vente", { ascending: false });
    } else {
      query = query.order("created_at", { ascending: false });
    }

    const { data, error, count } = await query.range(offset, offset + limit - 1);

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