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

    // Utilise la fonction SQL search_annonces_quick qui gère les accents via unaccent
    const { data, error } = await supabase.rpc('search_annonces_quick', { 
      query_text: q 
    });

    if (error) {
      console.error("Erreur search-quick RPC:", error);
      return NextResponse.json({ annonces: [] }, { status: 500 });
    }

    return NextResponse.json({ annonces: data || [] });
  } catch (err) {
    console.error("Erreur critique search-quick:", err);
    return NextResponse.json({ annonces: [] }, { status: 500 });
  }
}