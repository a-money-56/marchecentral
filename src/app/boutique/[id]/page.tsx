import { notFound } from "next/navigation";
import { AnnonceCard } from "@/components/annonce-card";
import { PublicHeader } from "@/components/public-header";
import { PublicFooter } from "@/components/public-footer";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { createSupabaseAdmin } from "@/lib/supabase/admin";

type Props = { params: Promise<{ id: string }> };

export default async function BoutiquePubliquePage({ params }: Props) {
  const { id } = await params;
  const admin = createSupabaseAdmin();

  // Récupérer la boutique avec l'utilisateur lié (pour vérifier verifie)
  const { data: boutique } = await admin
    .from("boutiques")
    .select("id, nom_public, adresse, utilisateurs(verifie, nom_entreprise_ou_personne)")
    .eq("id", id)
    .maybeSingle();

  if (!boutique) notFound();

  const utilisateur = Array.isArray(boutique.utilisateurs)
    ? boutique.utilisateurs[0]
    : boutique.utilisateurs;

  // Règle §7 : seules les boutiques vérifiées sont visibles publiquement
  if (!utilisateur?.verifie) notFound();

  // Récupérer les annonces disponibles de cette boutique
  const { data: annonces } = await admin
    .from("annonces")
    .select(
      "id, nom_produit, marque, photo_url, categorie, prix_vente, boutiques(nom_public, adresse)",
    )
    .eq("boutique_id", boutique.id)
    .eq("disponible", true)
    .order("created_at", { ascending: false });

  const list = annonces ?? [];

  // Stats
  const categoriesUniques = Array.from(
    new Set(list.map((a) => a.categorie).filter(Boolean)),
  );

  return (
    <div className="flex min-h-screen flex-col bg-muted">
      <PublicHeader />

      {/* Bannière boutique */}
      <div className="border-b border-border bg-gradient-to-br from-primary/10 via-background to-primary/5">
        <div className="mx-auto max-w-7xl px-4 py-10 md:py-14">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-5">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary via-primary/90 to-primary/70 text-3xl font-black text-primary-foreground shadow-xl md:h-24 md:w-24 md:text-4xl">
                {boutique.nom_public.charAt(0).toUpperCase()}
              </div>
              <div>
                <div className="mb-1 flex items-center gap-2">
                  <div className="flex h-5 w-5 items-center justify-center rounded-full bg-green-500/20">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-3 w-3 text-green-600"
                    >
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </div>
                  <span className="text-xs font-semibold uppercase tracking-wide text-green-600">
                    Vendeur vérifié
                  </span>
                </div>
                <h1 className="text-2xl font-black tracking-tight md:text-4xl">
                  {boutique.nom_public}
                </h1>
                {boutique.adresse && (
                  <div className="mt-2 flex items-center gap-1.5 text-sm text-muted-foreground">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-4 w-4"
                    >
                      <path d="M20 10c0 7-8 13-8 13s-8-6-8-13a8 8 0 0 1 16 0z" />
                      <circle cx="12" cy="10" r="3" />
                    </svg>
                    {boutique.adresse}
                  </div>
                )}
              </div>
            </div>

            <div className="flex gap-3">
              <Card className="min-w-[110px] border-border/50 shadow-sm">
                <CardContent className="pt-5 text-center">
                  <p className="text-3xl font-black text-primary">{list.length}</p>
                  <p className="mt-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Produits
                  </p>
                </CardContent>
              </Card>
              <Card className="min-w-[110px] border-border/50 shadow-sm">
                <CardContent className="pt-5 text-center">
                  <p className="text-3xl font-black text-primary">
                    {categoriesUniques.length}
                  </p>
                  <p className="mt-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Catégories
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>

      {/* Catalogue de la boutique */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8">
        {list.length === 0 ? (
          <div className="rounded-xl bg-card p-12 text-center shadow-sm">
            <p className="text-sm text-muted-foreground">
              Ce vendeur n'a aucun produit disponible pour le moment.
            </p>
          </div>
        ) : (
          <>
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold">
                Catalogue de {boutique.nom_public}
              </h2>
              <Badge variant="secondary">{list.length} produit{list.length > 1 ? "s" : ""}</Badge>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
              {list.map((a) => (
                <AnnonceCard key={a.id} annonce={a} />
              ))}
            </div>
          </>
        )}
      </main>

      <PublicFooter />
    </div>
  );
}