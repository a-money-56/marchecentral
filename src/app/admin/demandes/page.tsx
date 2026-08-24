import Link from "next/link";
import { createSupabaseAdmin } from "@/lib/supabase/admin";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type Props = {
  searchParams: Promise<{
    statut?: string;
    date_debut?: string;
    date_fin?: string;
    q?: string;
  }>;
};

const FILTRES = [
  { valeur: "tous", label: "Toutes" },
  { valeur: "creee", label: "Créées" },
  { valeur: "a_traiter", label: "À traiter" },
  { valeur: "stock_confirme", label: "Stock confirmé" },
  { valeur: "lien_envoye", label: "Lien envoyé" },
  { valeur: "payee", label: "Payées" },
  { valeur: "en_livraison", label: "En livraison" },
  { valeur: "cloturee", label: "Clôturées" },
  { valeur: "annulees", label: "Annulées" },
];

function BadgeStatut({ statut }: { statut: string }) {
  if (statut.startsWith("annulee")) {
    return <Badge variant="destructive">Annulée</Badge>;
  }
  switch (statut) {
    case "creee":
      return <Badge variant="secondary">Créée</Badge>;
    case "a_traiter":
      return <Badge variant="warning">À traiter</Badge>;
    case "stock_confirme":
      return <Badge variant="success">Stock confirmé</Badge>;
    case "lien_envoye":
      return <Badge variant="warning">Lien envoyé</Badge>;
    case "payee":
      return <Badge variant="success">Payée</Badge>;
    case "en_livraison":
      return <Badge variant="warning">En livraison</Badge>;
    case "cloturee":
      return <Badge variant="success">Clôturée</Badge>;
    default:
      return <Badge variant="secondary">{statut}</Badge>;
  }
}

export default async function AdminDemandesPage({ searchParams }: Props) {
  const { statut, date_debut, date_fin, q } = await searchParams;
  const filtre = statut ?? "tous";

  const admin = createSupabaseAdmin();
  let query = admin
    .from("demandes")
    .select(
      "id, numero_affichage, statut, date_creation, numero_client, nom_entreprise_client, quantite, annonces(nom_produit, prix_vente, boutiques(nom_public))",
    )
    .order("date_creation", { ascending: false })
    .limit(100);

  if (filtre === "annulees") query = query.like("statut", "annulee%");
  else if (filtre !== "tous") query = query.eq("statut", filtre);

  if (date_debut) query = query.gte("date_creation", date_debut);
  if (date_fin) query = query.lte("date_creation", date_fin);

  if (q && q.trim()) {
    query = query.or(
      `nom_entreprise_client.ilike.%${q.trim()}%,numero_client.ilike.%${q.trim()}%`,
    );
  }

  const { data: demandes } = await query;
  const list = demandes ?? [];

  return (
    <div className="space-y-4">
      {/* Filtres statut */}
      <div className="flex flex-wrap items-center gap-2">
        {FILTRES.map((f) => (
          <Link
            key={f.valeur}
            href={
              f.valeur === "tous"
                ? "/admin/demandes"
                : `/admin/demandes?statut=${f.valeur}`
            }
            className={
              filtre === f.valeur
                ? "rounded-full bg-primary px-3 py-1 text-xs font-medium text-primary-foreground"
                : "rounded-full bg-card px-3 py-1 text-xs font-medium text-muted-foreground hover:text-foreground"
            }
          >
            {f.label}
          </Link>
        ))}
      </div>

      {/* Filtres avancés */}
      <Card>
        <CardContent className="pt-6">
          <form
            method="GET"
            action="/admin/demandes"
            className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
          >
            <div>
              <label htmlFor="date_debut" className="text-xs font-medium">
                Date début
              </label>
              <Input
                id="date_debut"
                type="date"
                name="date_debut"
                defaultValue={date_debut ?? ""}
              />
            </div>
            <div>
              <label htmlFor="date_fin" className="text-xs font-medium">
                Date fin
              </label>
              <Input
                id="date_fin"
                type="date"
                name="date_fin"
                defaultValue={date_fin ?? ""}
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="q" className="text-xs font-medium">
                Recherche (client, numéro)
              </label>
              <Input
                id="q"
                type="search"
                name="q"
                defaultValue={q ?? ""}
                placeholder="Nom entreprise, numéro…"
              />
            </div>
            {filtre !== "tous" && (
              <input type="hidden" name="statut" value={filtre} />
            )}
            <div className="sm:col-span-2 lg:col-span-4 flex items-end gap-2">
              <Button type="submit">Filtrer</Button>
              <Link
                href="/admin/demandes"
                className="text-sm text-muted-foreground hover:text-foreground"
              >
                Réinitialiser
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Tableau + Export CSV */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">Demandes ({list.length})</CardTitle>
            <a
              href={`/api/admin/export/demandes${
                filtre !== "tous" ? `?statut=${filtre}` : ""
              }`}
              className="text-sm text-primary hover:underline"
            >
              Exporter CSV →
            </a>
          </div>
        </CardHeader>
        <CardContent>
          {list.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              Aucune demande pour ce filtre.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>N°</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Produit</TableHead>
                  <TableHead>Client</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {list.map((d) => {
                  const annonce = Array.isArray(d.annonces)
                    ? d.annonces[0]
                    : d.annonces;
                  const boutique = Array.isArray(annonce?.boutiques)
                    ? annonce?.boutiques?.[0]
                    : annonce?.boutiques;
                  return (
                    <TableRow key={d.id}>
                      <TableCell className="font-medium">
                        {d.numero_affichage}
                      </TableCell>
                      <TableCell>
                        {new Date(d.date_creation).toLocaleString("fr-FR", {
                          day: "2-digit",
                          month: "2-digit",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </TableCell>
                      <TableCell>
                        <p>{annonce?.nom_produit ?? "—"}</p>
                        <p className="text-xs text-muted-foreground">
                          {boutique?.nom_public ?? ""} —{" "}
                          {annonce?.prix_vente?.toLocaleString("fr-FR")} FCFA
                        </p>
                      </TableCell>
                      <TableCell>
                        <p>{d.nom_entreprise_client ?? "—"}</p>
                        <p className="text-xs text-muted-foreground">
                          {d.numero_client ?? ""}
                        </p>
                      </TableCell>
                      <TableCell>
                        <BadgeStatut statut={d.statut} />
                      </TableCell>
                      <TableCell>
                        <Link
                          href={`/admin/demandes/${d.id}`}
                          className="text-sm text-primary hover:underline"
                        >
                          Traiter →
                        </Link>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}