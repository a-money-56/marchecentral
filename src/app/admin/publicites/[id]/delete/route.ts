import { NextResponse } from "next/server";
import { exigerAdmin } from "@/modules/back-office/guards";
import { createSupabaseAdmin } from "@/lib/supabase/admin";

type Props = { params: Promise<{ id: string }> };

export async function POST(req: Request, { params }: Props) {
  await exigerAdmin();
  const { id } = await params;
  const supabase = createSupabaseAdmin();

  // 1. Supprimer l'entrée de la base de données
  const { error } = await supabase
    .from("publicites")
    .delete()
    .eq("id", id);

  if (error) {
    console.error("Erreur suppression publicité:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // 2. CORRECTION : Utiliser NEXT_PUBLIC_APP_URL pour garantir la redirection vers le bon domaine
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://marchecentral.pro";
  return NextResponse.redirect(new URL("/admin/publicites", baseUrl));
}