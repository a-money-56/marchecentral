import { redirect } from "next/navigation";
import { createSupabaseServer } from "@/lib/supabase/server";

// Garde d'accès back-office : exige une session ET le flag administrateur.
// À appeler dans le layout /admin pour couvrir toutes les pages admin.
export async function exigerAdmin() {
  const supabase = await createSupabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/auth");

  const { data: profil } = await supabase
    .from("utilisateurs")
    .select("administrateur")
    .eq("id", user.id)
    .maybeSingle();

  if (!profil?.administrateur) redirect("/");
  return user;
}