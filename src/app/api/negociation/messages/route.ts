import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { createSupabaseAdmin } from "@/lib/supabase/admin";
import { createSupabaseServer } from "@/lib/supabase/server";
import { lireMessages } from "@/modules/agent-negociation/service";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const conversationId = url.searchParams.get("conversationId");
  if (!conversationId) {
    return NextResponse.json({ error: "conversationId requis" }, { status: 400 });
  }

  const supabase = await createSupabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const cookieStore = await cookies();
  const token = cookieStore.get("marchecentral_conv_token")?.value ?? null;

  const admin = createSupabaseAdmin();
  const { data: conv } = await admin
    .from("conversations")
    .select("id, utilisateur_id, token, statut, etat, demande_id")
    .eq("id", conversationId)
    .single();
  if (!conv) return NextResponse.json({ error: "introuvable" }, { status: 404 });

  const ok = user ? conv.utilisateur_id === user.id : conv.token === token;
  if (!ok) return NextResponse.json({ error: "acces refuse" }, { status: 403 });

  const messages = await lireMessages(conversationId);
  return NextResponse.json({
    messages,
    statut: conv.statut,
    etat: conv.etat,
    demandeId: conv.demande_id,
  });
}