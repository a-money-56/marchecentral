import Link from "next/link";
import { redirect } from "next/navigation";
import { exigerAdmin } from "@/modules/back-office/guards";
import { createSupabaseAdmin } from "@/lib/supabase/admin";
import { AdminPublicitesForm } from "../../publicites-form";

type Props = { params: Promise<{ id: string }> };

export default async function ModifierPublicitePage({ params }: Props) {
  await exigerAdmin();
  const { id } = await params;
  const supabase = createSupabaseAdmin();

  const { data: pub } = await supabase
    .from("publicites")
    .select("id, nom, lien, image_url, date_debut, date_fin, ordre, actif")
    .eq("id", id)
    .single();

  if (!pub) redirect("/admin/publicites");

  return (
    <div className="min-h-screen bg-muted/30">
      <div className="border-b border-border bg-card px-4 py-4 mb-6 rounded-b-xl sm:px-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <Link href="/admin/publicites" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors flex items-center gap-2">
            <span className="text-lg">←</span> Retour aux publicités
          </Link>
          <h1 className="text-xl font-bold text-foreground">Modifier la publicité</h1>
          <div className="hidden sm:block w-40" />
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        <AdminPublicitesForm mode="edit" initialData={pub} />
      </div>
    </div>
  );
}