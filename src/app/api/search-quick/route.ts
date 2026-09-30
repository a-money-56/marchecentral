import { NextResponse } from "next/server";
import { createSupabaseServer } from "@/lib/supabase/server";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q")?.trim() ?? "";

    if (q.length < 2) {
      return NextResponse.json({ annonces: [] });
    }

    const supabase = await createSupabaseServer();

    // Recherche multi-mots (OR) pour une meilleure pertinence
    const words = q.split(/\s+/).filter(w => w.length > 0);
    const orConditions = words.map(word => 
      `nom_produit.ilike.%${word}%,marque.ilike.%${word}%,description.ilike.%${word}%`
    ).join(',');

    const { data, error } = await supabase
      .from("annonces")
      .select("id, nom_produit, prix_vente, photo_url, categorie")
      .eq("disponible", true)
      .or(orConditions)
      .order("created_at", { ascending: false })
      .limit(8); // Limite à 8 résultats pour le dropdown

    if (error) {
      console.error("Erreur search-quick:", error);
      return NextResponse.json({ annonces: [] }, { status: 500 });
    }

    return NextResponse.json({ annonces: data || [] });
  } catch (err) {
    console.error("Erreur critique search-quick:", err);
    return NextResponse.json({ annonces: [] }, { status: 500 });
  }
}