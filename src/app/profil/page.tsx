import { redirect } from "next/navigation";
import { createSupabaseServer } from "@/lib/supabase/server";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { LogoutButton } from "@/components/logout-button";
import { ProfilForm } from "./profil-form";

export default async function ProfilPage() {
  const supabase = await createSupabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth");
  }

  const { data: profil } = await supabase
    .from("utilisateurs")
    .select("*")
    .eq("id", user.id)
    .single();

  return (
    <main className="flex min-h-screen items-center justify-center bg-muted p-4">
      <div className="w-full max-w-md space-y-4">
        <Card>
          <CardHeader>
            <CardTitle>Mon compte</CardTitle>
            <CardDescription>Profil utilisateur Dealer</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <p>
              <span className="font-medium">Téléphone :</span>{" "}
              {profil?.telephone ?? user.phone ?? "—"}
            </p>
            <p>
              <span className="font-medium">Email :</span>{" "}
              {profil?.email || "—"}
            </p>
            <p>
              <span className="font-medium">Nom :</span>{" "}
              {profil?.nom_entreprise_ou_personne ?? "—"}
            </p>
            <p>
              <span className="font-medium">Localisation :</span>{" "}
              {profil?.localisation ?? "—"}
            </p>
            <p className="flex items-center justify-between gap-2">
  <span className="font-medium">Boutique :</span>
  {profil?.boutique_activee ? (
    <Badge variant="success">Activée</Badge>
  ) : (
    <>
      <Badge variant="secondary">Non activée</Badge>
    </>
  )}
</p>
{!profil?.boutique_activee && (
  <a
    href="/boutique/nouvelle"
    className="block w-full rounded-md bg-primary px-4 py-2 text-center text-sm font-medium text-primary-foreground hover:bg-primary/90"
  >
    Activer ma boutique
  </a>
)}
{profil?.boutique_activee && (
  <a
    href="/catalogue"
    className="block w-full rounded-md border border-border px-4 py-2 text-center text-sm font-medium hover:bg-muted"
  >
    Gérer mon catalogue
  </a>
)}
            <p className="flex items-center gap-2">
              <span className="font-medium">Statut vendeur :</span>
              {profil?.verifie ? (
                <Badge variant="success">Vérifié</Badge>
              ) : (
                <Badge variant="warning">En attente</Badge>
              )}
            </p>
            <div className="pt-2">
              <LogoutButton />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Compléter mon profil</CardTitle>
            <CardDescription>
              Ces informations servent à la mise en relation par l'équipe
              Dealer. Elles ne sont jamais visibles publiquement.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ProfilForm
              initial={{
                nom_entreprise_ou_personne:
                  profil?.nom_entreprise_ou_personne ?? null,
                email: profil?.email ?? null,
                localisation: profil?.localisation ?? null,
              }}
            />
          </CardContent>
        </Card>
      </div>
    </main>
  );
}