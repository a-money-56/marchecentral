import { redirect } from "next/navigation";
import Link from "next/link";
import { createSupabaseServer } from "@/lib/supabase/server";
import { AdminPublicitesForm } from "./publicites-form";

export default async function AdminPublicitesPage() {
  const supabase = await createSupabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/connexion-admin");

  const { data: publicites } = await supabase
    .from("publicites")
    .select("*, boutiques(nom_public)")
    .order("ordre", { ascending: true });

  return (
    <div className="min-h-screen bg-muted">
      {/* En-tête simple avec lien de retour */}
      <div className="border-b border-border bg-card px-6 py-4">
        <div className="mx-auto max-w-7xl flex items-center justify-between">
          <Link href="/admin" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
            ← Retour au tableau de bord
          </Link>
          <h1 className="text-xl font-bold">Gestion des publicités</h1>
          <div className="w-32" /> {/* Spacer pour centrer le titre visuellement */}
        </div>
      </div>

      <main className="mx-auto max-w-7xl px-4 py-8">
        <div className="mb-8">
          <p className="text-muted-foreground">
            Ajoutez et gérez les annonces sponsorisées visibles sur la page d'accueil.
          </p>
        </div>

        <div className="mb-8">
          <AdminPublicitesForm />
        </div>

        <div className="rounded-xl border border-border bg-card">
          <div className="border-b border-border px-6 py-4">
            <h2 className="text-lg font-semibold">Publicités existantes</h2>
          </div>
          <div className="divide-y divide-border">
            {publicites && publicites.length > 0 ? (
              publicites.map((pub) => (
                <div key={pub.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-6 py-4">
                  <div className="flex items-center gap-4">
                    <img
                      src={pub.image_url}
                      alt={pub.nom}
                      className="h-16 w-16 rounded-lg object-cover bg-muted"
                    />
                    <div>
                      <p className="font-semibold">{pub.nom}</p>
                      <p className="text-sm text-muted-foreground">
                        {pub.boutiques?.nom_public || "Lien externe"}
                      </p>
                      <div className="mt-1 flex flex-wrap gap-2 text-xs">
                        <span className={`rounded px-2 py-0.5 ${
                          pub.actif ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-700"
                        }`}>
                          {pub.actif ? "Active" : "Inactive"}
                        </span>
                        <span className="text-muted-foreground">
                          Du {new Date(pub.date_debut).toLocaleDateString("fr-FR")}
                          {pub.date_fin && ` au ${new Date(pub.date_fin).toLocaleDateString("fr-FR")}`}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <form action={`/admin/publicites/${pub.id}/toggle`} method="POST">
                      <button
                        type="submit"
                        className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                          pub.actif
                            ? "bg-yellow-100 text-yellow-700 hover:bg-yellow-200"
                            : "bg-green-100 text-green-700 hover:bg-green-200"
                        }`}
                      >
                        {pub.actif ? "Désactiver" : "Activer"}
                      </button>
                    </form>
                    <form action={`/admin/publicites/${pub.id}/delete`} method="POST">
                      <button
                        type="submit"
                        className="rounded-lg bg-red-100 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-200 transition-colors"
                      >
                        Supprimer
                      </button>
                    </form>
                  </div>
                </div>
              ))
            ) : (
              <div className="px-6 py-12 text-center text-muted-foreground">
                Aucune publicité pour le moment
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}