import Link from "next/link";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default async function CataloguePage() {
  const supabase = await createSupabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/auth");

  const { data: boutique } = await supabase
    .from("boutiques")
    .select("id, nom_public")
    .eq("utilisateur_id", user.id)
    .single();

  if (!boutique) redirect("/boutique/nouvelle");

  const { data: annonces } = await supabase
    .from("annonces")
    .select("*")
    .eq("boutique_id", boutique.id)
    .order("created_at", { ascending: false });

  const list = annonces ?? [];
  const total = list.length;
  const enLigne = list.filter((a) => a.stock_quantite > 0).length;
  const rupture = total - enLigne;

  return (
    <main className="min-h-screen bg-muted p-4 md:p-8">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Mon catalogue</h1>
            <p className="text-sm text-muted-foreground">{boutique.nom_public}</p>
          </div>
          <Link
            href="/catalogue/nouvelle"
            className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            + Nouvelle annonce
          </Link>
        </div>

        <div className="rounded-md bg-accent p-3 text-sm text-accent-foreground">
          Vos annonces ne seront visibles publiquement qu'après vérification de
          votre boutique par l'équipe Dealer (appel téléphonique).
        </div>

        <div className="grid grid-cols-3 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total annonces
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{total}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                En ligne
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-emerald-600">{enLigne}</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                En rupture
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-red-600">{rupture}</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Mes annonces</CardTitle>
            <CardDescription>
              Le prix fournisseur reste privé. Le prix public inclut la marge
              automatique.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {total === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">
                Aucune annonce pour l'instant. Cliquez sur « + Nouvelle annonce »
                pour publier votre premier produit.
              </p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Produit</TableHead>
                    <TableHead>Prix fournisseur</TableHead>
                    <TableHead>Prix public</TableHead>
                    <TableHead>Stock</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {list.map((a) => (
                    <TableRow key={a.id}>
                      <TableCell className="font-medium">{a.nom_produit}</TableCell>
                      <TableCell>
                        {a.prix_fournisseur.toLocaleString("fr-FR")} FCFA
                      </TableCell>
                      <TableCell>
                        {a.prix_vente.toLocaleString("fr-FR")} FCFA
                      </TableCell>
                      <TableCell>{a.stock_quantite}</TableCell>
                      <TableCell>
                        {a.stock_quantite > 0 ? (
                          <Badge variant="success">En ligne</Badge>
                        ) : (
                          <Badge variant="destructive">Rupture</Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        <Link
                          href={`/catalogue/${a.id}/modifier`}
                          className="text-sm text-primary hover:underline"
                        >
                          Modifier
                        </Link>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  );
}