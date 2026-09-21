import Link from "next/link";
import Image from "next/image";
import { exigerAdmin } from "@/modules/back-office/guards";
import { createSupabaseAdmin } from "@/lib/supabase/admin";
import { AdminPublicitesForm } from "./publicites-form";

export default async function AdminPublicitesPage() {
  await exigerAdmin();
  const supabase = createSupabaseAdmin();

  const { data: publicites } = await supabase
    .from("publicites")
    .select("*, boutiques(nom_public)")
    .order("ordre", { ascending: true });

  return (
    <div className="min-h-screen bg-muted/30">
      <div className="border-b border-border bg-card px-4 py-4 mb-6 rounded-b-xl sm:px-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <Link href="/admin" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors flex items-center gap-2">
            <span className="text-lg">←</span> Retour au tableau de bord
          </Link>
          <h1 className="text-xl font-bold text-foreground">Gestion des publicités</h1>
          <div className="hidden sm:block w-40" />
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="mb-8">
          <p className="text-muted-foreground text-sm sm:text-base">
            Ajoutez et gérez les annonces sponsorisées. Nombre illimité.
          </p>
        </div>

        {/* CORRECTION ICI : Ajout de mode="create" */}
        <div className="mb-8">
          <AdminPublicitesForm mode="create" />
        </div>

        <div className="rounded-xl border border-border bg-card overflow-hidden shadow-sm">
          <div className="border-b border-border px-4 py-4 sm:px-6 bg-muted/50">
            <h2 className="text-lg font-semibold text-foreground">Publicités existantes</h2>
          </div>

          <div className="divide-y divide-border">
            {publicites && publicites.length > 0 ? (
              publicites.map((pub) => {
                const isExpired = pub.date_fin && new Date(pub.date_fin) < new Date();
                const isActive = pub.actif && !isExpired;
                
                let statusLabel = "Désactivé";
                let statusColor = "bg-slate-100 text-slate-600";
                
                if (isExpired) {
                  statusLabel = "Expiré";
                  statusColor = "bg-orange-100 text-orange-700";
                } else if (isActive) {
                  statusLabel = "Active";
                  statusColor = "bg-emerald-100 text-emerald-700";
                }

                return (
                  <div key={pub.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-4 py-4 sm:px-6">
                    <div className="flex items-start sm:items-center gap-4 w-full sm:w-auto min-w-0">
                      <div className="relative h-16 w-16 shrink-0 rounded-lg overflow-hidden bg-muted border border-border">
                        <Image
                          src={pub.image_url}
                          alt={pub.nom}
                          fill
                          className="object-cover"
                          sizes="64px"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-foreground truncate">{pub.nom}</p>
                        <p className="text-sm text-muted-foreground truncate">
                          {pub.boutiques?.nom_public || "Lien externe"}
                        </p>
                        <div className="mt-2 flex flex-wrap gap-2 text-xs">
                          <span className={`rounded-full px-2.5 py-1 font-medium ${statusColor}`}>
                            {statusLabel === "Active" ? "●" : "○"} {statusLabel}
                          </span>
                          <span className="rounded-full bg-muted px-2.5 py-1 text-muted-foreground">
                            Du {new Date(pub.date_debut).toLocaleDateString("fr-FR")}
                            {pub.date_fin && ` au ${new Date(pub.date_fin).toLocaleDateString("fr-FR")}`}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-2 w-full sm:w-auto">
                      <Link 
                        href={`/admin/publicites/${pub.id}/modifier`}
                        className="flex-1 sm:flex-none text-center rounded-lg bg-blue-500/15 px-4 py-2 text-sm font-medium text-blue-700 hover:bg-blue-500/25 transition-colors"
                      >
                        Modifier
                      </Link>
                      <form action={`/admin/publicites/${pub.id}/toggle`} method="POST" className="flex-1 sm:flex-none">
                        <button
                          type="submit"
                          className={`w-full sm:w-auto rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                            isActive
                              ? "bg-yellow-500/15 text-yellow-700 hover:bg-yellow-500/25"
                              : "bg-emerald-500/15 text-emerald-700 hover:bg-emerald-500/25"
                          }`}
                        >
                          {isActive ? "Désactiver" : "Activer"}
                        </button>
                      </form>
                      <form action={`/admin/publicites/${pub.id}/delete`} method="POST" className="flex-1 sm:flex-none">
                        <button
                          type="submit"
                          className="w-full sm:w-auto rounded-lg bg-red-500/15 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-500/25 transition-colors"
                        >
                          Supprimer
                        </button>
                      </form>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="px-6 py-12 text-center text-muted-foreground">
                Aucune publicité pour le moment
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}