import { NextResponse } from "next/server";
import { createSupabaseAdmin } from "@/lib/supabase/admin";
import { exigerAdmin } from "@/modules/back-office/guards";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  await exigerAdmin();
  const { id } = await params;
  const body = await req.json();
  const verifie = Boolean(body?.verifie);

  const admin = createSupabaseAdmin();
  const { error } = await admin
    .from("utilisateurs")
    .update({ verifie })
    .eq("id", id);

  if (error) {
    console.error("Erreur mise à jour vérification vendeur:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true, verifie });
}