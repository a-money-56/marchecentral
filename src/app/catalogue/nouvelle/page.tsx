import { redirect } from "next/navigation";
import { createSupabaseServer } from "@/lib/supabase/server";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { AnnonceForm } from "./annonce-form";

export default async function NouvelleAnnoncePage() {
  const supabase = await createSupabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/auth");

  const { data: boutique } = await supabase
    .from("boutiques")
    .select("id")
    .eq("utilisateur_id", user.id)
    .single();

  if (!boutique) redirect("/boutique/nouvelle");

  return (
    <main className="min-h-screen bg-muted p-4 md:p-8">
      <div className="mx-auto max-w-2xl">
        <Card>
          <CardHeader>
            <CardTitle>Ajouter une annonce</CardTitle>
            <CardDescription>
              Le prix fournisseur reste privé. Le prix public est calculé
              automatiquement selon le barème de marge Marché Central.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <AnnonceForm userId={user.id} boutiqueId={boutique.id} />
          </CardContent>
        </Card>
      </div>
    </main>
  );
}