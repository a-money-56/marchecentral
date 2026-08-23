import { redirect } from "next/navigation";
import { createSupabaseServer } from "@/lib/supabase/server";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { BoutiqueForm } from "./boutique-form";

export default async function NouvelleBoutiquePage() {
  const supabase = await createSupabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth");
  }

  const { data: profil } = await supabase
    .from("utilisateurs")
    .select("boutique_activee")
    .eq("id", user.id)
    .single();

  if (profil?.boutique_activee) {
    redirect("/boutique");
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-muted p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Activer ma boutique</CardTitle>
          <CardDescription>
            Commencez à vendre votre matériel sur Marché Central. Votre boutique sera
            visible publiquement après vérification.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <BoutiqueForm userId={user.id} />
        </CardContent>
      </Card>
    </main>
  );
}