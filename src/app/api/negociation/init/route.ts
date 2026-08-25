import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { createSupabaseServer } from "@/lib/supabase/server";
import { creerOuReprendreConversation } from "@/modules/agent-negociation/service";

export async function POST(req: Request) {
  const body = await req.json();
  const annonceId = body?.annonceId as string | undefined;
  const termeRecherche = (body?.termeRecherche as string | undefined) ?? null;
  if (!annonceId) {
    return NextResponse.json({ error: "annonceId requis" }, { status: 400 });
  }

  const supabase = await createSupabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const cookieStore = await cookies();
  const token = cookieStore.get("marchecentral_conv_token")?.value ?? null;

  const result = await creerOuReprendreConversation(
    { userId: user?.id ?? null, token },
    annonceId,
    termeRecherche,
  );
  if (result.error || !result.conversation) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  const res = NextResponse.json({
    conversationId: result.conversation.id,
    messages: result.messages,
    statut: result.conversation.statut,
    etat: result.conversation.etat,
    prenomAgente: result.conversation.prenom_agente,
  });
  if (result.nouveauToken) {
    res.cookies.set("marchecentral_conv_token", result.nouveauToken, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
  }
  return res;
}