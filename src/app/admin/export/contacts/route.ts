import { NextResponse } from "next/server";
import { createSupabaseAdmin } from "@/lib/supabase/admin";
import { exigerAdmin } from "@/modules/back-office/guards";

export async function GET(req: Request) {
  await exigerAdmin();

  const admin = createSupabaseAdmin();
  const { data: contacts } = await admin
    .from("contacts")
    .select("nom, type_relation, telephone, email, date_ajout")
    .order("date_ajout", { ascending: false });

  const BOM = "\uFEFF";
  const header = "Nom;Type;Téléphone;Email;Date ajout\n";
  const rows = (contacts ?? []).map((c) =>
    [
      c.nom,
      c.type_relation,
      c.telephone ?? "",
      c.email ?? "",
      new Date(c.date_ajout).toLocaleDateString("fr-FR"),
    ]
      .map((v) => `"${String(v).replace(/"/g, '""')}"`)
      .join(";"),
  );

  const csv = BOM + header + rows.join("\n");

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="contacts-${new Date().toISOString().split("T")[0]}.csv"`,
    },
  });
}