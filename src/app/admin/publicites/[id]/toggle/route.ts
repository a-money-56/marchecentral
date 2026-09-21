import { NextResponse } from "next/server";
import { exigerAdmin } from "@/modules/back-office/guards";
import { createSupabaseAdmin } from "@/lib/supabase/admin";

type Props = { params: Promise<{ id: string }> };

export async function POST(req: Request, { params }: Props) {
  await exigerAdmin();
  const { id } = await params;
  const supabase = createSupabaseAdmin();

  const { data: pub } = await supabase
    .from("publicites")
    .select("actif, date_fin")
    .eq("id", id)
    .single();

  if (!pub) {
    return NextResponse.json({ error: "Publicité introuvable" }, { status: 404 });
  }

  const nouvelEtatActif = !pub.actif;
  let dateFinUpdate = pub.date_fin;

  // Si on réactive une publicité expirée, on prolonge sa date de fin de 7 jours
  if (nouvelEtatActif && pub.date_fin) {
    const dateFinActuelle = new Date(pub.date_fin);
    const aujourdHui = new Date();
    
    if (dateFinActuelle < aujourdHui) {
      const nouvelleDate = new Date();
      nouvelleDate.setDate(nouvelleDate.getDate() + 7);
      dateFinUpdate = nouvelleDate.toISOString().split("T")[0];
    }
  }

  const { error } = await supabase
    .from("publicites")
    .update({ 
      actif: nouvelEtatActif,
      date_fin: dateFinUpdate 
    })
    .eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // CORRECTION : Utiliser NEXT_PUBLIC_APP_URL pour garantir la redirection vers le bon domaine
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://marchecentral.pro";
  return NextResponse.redirect(new URL("/admin/publicites", baseUrl));
}