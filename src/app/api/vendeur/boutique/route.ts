import { NextResponse } from "next/server";
import { createSupabaseServer } from "@/lib/supabase/server";
import { createSupabaseAdmin } from "@/lib/supabase/admin";

export async function POST(req: Request) {
  const supabase = await createSupabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  }

  const body = await req.json();
  const nom = (body?.nom_public as string | undefined)?.trim();
  const adresse = (body?.adresse as string | undefined)?.trim() || null;

  if (!nom) {
    return NextResponse.json({ error: "Nom public requis" }, { status: 400 });
  }

  const admin = createSupabaseAdmin();

  const { data: boutique } = await admin
    .from("boutiques")
    .select("id")
    .eq("utilisateur_id", user.id)
    .single();

  if (!boutique) {
    return NextResponse.json({ error: "Boutique introuvable" }, { status: 404 });
  }

  const { error } = await admin
    .from("boutiques")
    .update({ nom_public: nom, adresse })
    .eq("id", boutique.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}