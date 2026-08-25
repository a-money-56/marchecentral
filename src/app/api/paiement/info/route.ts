import { NextResponse } from "next/server";
import { createSupabaseAdmin } from "@/lib/supabase/admin";

function normaliser(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]/g, "");
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const refNorm = normaliser(searchParams.get("ref") ?? "");

  if (refNorm.length < 2) {
    return NextResponse.json(
      { error: "Référence trop courte (2 caractères min.)" },
      { status: 400 },
    );
  }

  const admin = createSupabaseAdmin();
  const { data: demandes, error } = await admin
    .from("demandes")
    .select("id, numero_affichage, annonces(prix_vente)");

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const correspondances = (demandes ?? []).filter((d: any) => {
    const idNorm = normaliser(String(d.id ?? ""));
    const numNorm = normaliser(String(d.numero_affichage ?? ""));
    return (
      idNorm.startsWith(refNorm) ||
      (numNorm.length > 0 && numNorm.endsWith(refNorm))
    );
  });

  if (correspondances.length === 0) {
    return NextResponse.json(
      { error: "Référence introuvable" },
      { status: 404 },
    );
  }
  if (correspondances.length > 1) {
    return NextResponse.json(
      { error: "Référence ambiguë — ajoutez des caractères" },
      { status: 400 },
    );
  }

  const demande: any = correspondances[0];
  const annonce = Array.isArray(demande.annonces)
    ? demande.annonces[0]
    : demande.annonces;
  const montant = Number(annonce?.prix_vente ?? 0);

  if (!montant) {
    return NextResponse.json(
      { error: "Montant indisponible pour cette commande" },
      { status: 400 },
    );
  }

  return NextResponse.json({ montant });
}