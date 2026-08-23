import { NextResponse } from "next/server";
import { createSupabaseServer } from "@/lib/supabase/server";
import { createSupabaseAdmin } from "@/lib/supabase/admin";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const supabase = await createSupabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();  if (!user) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  }

  const { id } = await params;
  const body = await req.json();
  const disponible = body?.disponible === true;

  const admin = createSupabaseAdmin();

  // Vérification : l'annonce appartient bien au vendeur connecté
  const { data: boutique } = await admin
    .from("boutiques")
    .select("id")
    .eq("utilisateur_id", user.id)
    .single();

  if (!boutique) {
    return NextResponse.json({ error: "Boutique introuvable" }, { status: 404 });
  }

  const { data: annonce } = await admin
    .from("annonces")
    .select("id, boutique_id")
    .eq("id", id)
    .single();

  if (!annonce || annonce.boutique_id !== boutique.id) {
    return NextResponse.json({ error: "Accès refusé" }, { status: 403 });
  }

  const { error } = await admin
    .from("annonces")
    .update({ visible: disponible })
    .eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true, disponible });
}