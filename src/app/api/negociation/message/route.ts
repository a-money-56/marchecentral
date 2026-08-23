import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { createSupabaseServer } from "@/lib/supabase/server";
import { traiterMessageClient } from "@/modules/agent-negociation/service";

export async function POST(req: Request) {
  const body = await req.json();
  const conversationId = body?.conversationId as string | undefined;
  const texte = (body?.texte as string | undefined)?.trim();
  if (!conversationId || !texte) {
    return NextResponse.json({ error: "champs requis" }, { status: 400 });
  }

  const supabase = await createSupabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const cookieStore = await cookies();
  const token = cookieStore.get("marchecentral_conv_token")?.value ?? null;

  const result = await traiterMessageClient(
    conversationId,
    { userId: user?.id ?? null, token },
    texte,
  );
  if (result.error) {
    const status = result.error === "acces refuse" ? 403 : 400;
    return NextResponse.json({ error: result.error }, { status });
  }
  return NextResponse.json(result);
}