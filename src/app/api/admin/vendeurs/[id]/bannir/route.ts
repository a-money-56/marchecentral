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
  const bannie = Boolean(body?.bannie);

  const admin = createSupabaseAdmin();

  const { data: boutique } = await admin
    .from("boutiques")
    .select("id")
    .eq("utilisateur_id", id)
    .maybeSingle();

  if (!boutique) {
    return NextResponse.json({ error: "Boutique introuvable" }, { status: 404 });
  }

  const { error } = await admin
    .from("boutiques")
    .update({ bannie })
    .eq("id", boutique.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true, bannie });
}