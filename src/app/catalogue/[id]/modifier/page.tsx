import { redirect } from "next/navigation";
import { createSupabaseServer } from "@/lib/supabase/server";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { AnnonceEditForm } from "./annonce-edit-form";

type Props = { params: Promise<{ id: string }> };

export default async function ModifierAnnoncePage({ params }: Props) {
  const { id } = await params;
  const supabase = await createSupabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/auth");

  const { data: annonce } = await supabase
    .from("annonces")
    .select("*")
    .eq("id", id)
    .single();

  if (!annonce) redirect("/catalogue");

  return (
    <main className="min-h-screen bg-muted p-4 md:p-8">
      <div className="mx-auto max-w-2xl">
        <Card>
          <CardHeader>
            <CardTitle>Modifier l'annonce</CardTitle>
            <CardDescription>
              {annonce.nom_produit} — le prix public est recalculé
              automatiquement si vous changez le prix fournisseur.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <AnnonceEditForm annonce={annonce} userId={user.id} />
          </CardContent>
        </Card>
      </div>
    </main>
  );
}