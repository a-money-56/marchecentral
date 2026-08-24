import { NextResponse } from "next/server";
import { createSupabaseAdmin } from "@/lib/supabase/admin";
import { exigerAdmin } from "@/modules/back-office/guards";

export async function GET(req: Request) {
  await exigerAdmin();

  const { searchParams } = new URL(req.url);
  const statut = searchParams.get("statut");

  const admin = createSupabaseAdmin();
  let query = admin
    .from("demandes")
    .select(
      "numero_affichage, date_creation, statut, numero_client, nom_entreprise_client, annonces(nom_produit, prix_vente, boutiques(nom_public))",
    )
    .order("date_creation", { ascending: false });

  if (statut && statut !== "tous") {
    if (statut === "annulees") query = query.like("statut", "annulee%");
    else query = query.eq("statut", statut);
  }

  const { data: demandes } = await query;

  // Format CSV (séparateur ; + BOM UTF-8 pour Excel FR)
  const BOM = "\uFEFF";
  const header =
    "N°;Date;Statut;Produit;Boutique;Prix;Client;Numéro\n";
  const rows = (demandes ?? []).map((d) => {
    const annonce: any = Array.isArray(d.annonces) ? d.annonces[0] : d.annonces;
    const boutique: any = Array.isArray(annonce?.boutiques)
      ? annonce?.boutiques?.[0]
      : annonce?.boutiques;
    return [
      d.numero_affichage,
      new Date(d.date_creation).toLocaleString("fr-FR"),
      d.statut,
      annonce?.nom_produit ?? "",
      boutique?.nom_public ?? "",
      annonce?.prix_vente?.toLocaleString("fr-FR") ?? "",
      d.nom_entreprise_client ?? "",
      d.numero_client ?? "",
    ]
      .map((v) => `"${String(v).replace(/"/g, '""')}"`)
      .join(";");
  });

  const csv = BOM + header + rows.join("\n");

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="demandes-${new Date().toISOString().split("T")[0]}.csv"`,
    },
  });
}