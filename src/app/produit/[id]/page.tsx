import Link from "next/link";
import { redirect } from "next/navigation";
import { PublicHeader } from "@/components/public-header";
import { AnnonceCard } from "@/components/annonce-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { createSupabaseServer } from "@/lib/supabase/server";

type Props = { params: Promise<{ id: string }> };

export default async function ProduitPage({ params }: Props) {
  const { id } = await params;
  const supabase = await createSupabaseServer();

  const { data: annonce } = await supabase
    .from("annonces")
    .select(
      "id, nom_produit, marque, description, photo_url, categorie, prix_vente, boutique_id, boutiques(nom_public, adresse)",
    )
    .eq("id", id)
    .eq("disponible", true)
    .single();

  if (!annonce) redirect("/");

  const boutique = Array.isArray(annonce.boutiques)
    ? annonce.boutiques[0]
    : annonce.boutiques;

  // Produits similaires : même catégorie, autres boutiques
  const { data: similaires } = await supabase
    .from("annonces")
    .select(
      "id, nom_produit, marque, photo_url, categorie, prix_vente, boutiques(nom_public)",
    )
    .eq("disponible", true)
    .eq("categorie", annonce.categorie)
    .neq("id", id)
    .order("created_at", { ascending: false })
    .limit(6);

  const listSimilaires = (similaires ?? []).slice(0, 6);

  return (
    <div className="min-h-screen bg-muted">
      <PublicHeader />
      <main className="mx-auto max-w-5xl px-4 py-6">
        {/* Breadcrumb */}
        <div className="mb-4 flex items-center gap-2 text-sm text-muted-foreground">
          <Link href="/" className="hover:text-foreground">
            Accueil
          </Link>
          <span>›</span>
          <Link href={`/recherche?q=${encodeURIComponent(annonce.categorie)}`} className="hover:text-foreground">
            {annonce.categorie}
          </Link>
          <span>›</span>
          <span className="truncate text-foreground">{annonce.nom_produit}</span>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {/* Photo principale */}
          <div className="overflow-hidden rounded-lg bg-card shadow-sm">
            {annonce.photo_url ? (
              <img
                src={annonce.photo_url}
                alt={annonce.nom_produit}
                className="aspect-square w-full object-cover"
              />
            ) : (
              <div className="flex aspect-square w-full items-center justify-center bg-muted p-6 text-center text-muted-foreground">
                <p className="text-lg">{annonce.nom_produit}</p>
              </div>
            )}
          </div>

          {/* Informations produit */}
          <div className="space-y-4">
            <div>
              <p className="text-xs uppercase tracking-wide text-muted-foreground">
                {annonce.categorie}
                {annonce.marque && ` · ${annonce.marque}`}
              </p>
              <h1 className="mt-1 text-2xl font-extrabold">{annonce.nom_produit}</h1>
            </div>

            <p className="text-3xl font-bold text-primary">
              {annonce.prix_vente.toLocaleString("fr-FR")} FCFA
            </p>

            {annonce.description && (
              <p className="text-sm leading-relaxed text-muted-foreground">
                {annonce.description}
              </p>
            )}

            {/* Carte boutique */}
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs uppercase tracking-wide text-muted-foreground">
                      Vendu par
                    </p>
                    <p className="mt-1 flex items-center gap-2 text-base font-semibold">
                      {boutique?.nom_public ?? "Boutique partenaire"}
                      <Badge variant="success" className="text-[10px]">
                        Vérifié
                      </Badge>
                    </p>
                    {boutique?.adresse && (
                      <p className="mt-1 text-sm text-muted-foreground">
                        📍 {boutique.adresse}
                      </p>
                    )}
                  </div>
                </div>
                <Link href={`/negocier/${annonce.id}`} className="mt-4 block">
                  <Button className="w-full" size="lg">
                    Négocier ce produit
                  </Button>
                </Link>
              </CardContent>
            </Card>

            <p className="text-xs text-muted-foreground">
              Les coordonnées complètes du vendeur et de l'acheteur ne sont jamais
              partagées. La transaction est gérée par De-Lect.
            </p>
          </div>
        </div>

        {/* Produits similaires */}
        {listSimilaires.length > 0 && (
          <section className="mt-10">
            <h2 className="mb-4 text-lg font-bold">
              Autres vendeurs dans la même catégorie
            </h2>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
              {listSimilaires.map((a) => (
                <AnnonceCard key={a.id} annonce={a as any} />
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}