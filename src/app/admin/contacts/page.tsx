import Link from "next/link";
import { createSupabaseAdmin } from "@/lib/supabase/admin";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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

type SearchParams = Promise<{ type?: string; q?: string }>;

function BadgeType({ type }: { type: string }) {
  if (type === "vendeur") return <Badge variant="warning">Vendeur</Badge>;
  if (type === "client") return <Badge variant="success">Client</Badge>;
  return <Badge variant="secondary">{type}</Badge>;
}

function FilterLink({
  href,
  active,
  label,
}: {
  href: string;
  active: boolean;
  label: string;
}) {
  return (
    <Link
      href={href}
      className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
        active
          ? "bg-primary text-primary-foreground"
          : "bg-muted text-muted-foreground hover:bg-accent hover:text-accent-foreground"
      }`}
    >
      {label}
    </Link>
  );
}

export default async function AdminContactsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const { type, q } = await searchParams;
  const admin = createSupabaseAdmin();

  // Compteurs pour les filtres
  const { count: countTous } = await admin
    .from("contacts")
    .select("*", { count: "exact", head: true });
  const { count: countVendeurs } = await admin
    .from("contacts")
    .select("*", { count: "exact", head: true })
    .eq("type_relation", "vendeur");
  const { count: countClients } = await admin
    .from("contacts")
    .select("*", { count: "exact", head: true })
    .eq("type_relation", "client");

  // Requête principale avec filtres
  let query = admin
    .from("contacts")
    .select("*")
    .order("date_ajout", { ascending: false });

  if (type && type !== "tous") {
    query = query.eq("type_relation", type);
  }

  if (q && q.trim()) {
    query = query.ilike("nom", `%${q.trim()}%`);
  }

  const { data: contacts } = await query;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">Répertoire de contacts</h1>
        <p className="text-sm text-muted-foreground">
          {contacts?.length ?? 0} contact(s) affiché(s)
        </p>
      </div>

      {/* Filtres + recherche */}
      <Card>
        <CardContent className="pt-6">
          <form
            method="GET"
            action="/admin/contacts"
            className="flex flex-col gap-3 sm:flex-row sm:items-center"
          >
            <div className="flex flex-wrap gap-2">
              <FilterLink
                href="/admin/contacts"
                active={!type || type === "tous"}
                label={`Tous (${countTous ?? 0})`}
              />
              <FilterLink
                href="/admin/contacts?type=vendeur"
                active={type === "vendeur"}
                label={`Vendeurs (${countVendeurs ?? 0})`}
              />
              <FilterLink
                href="/admin/contacts?type=client"
                active={type === "client"}
                label={`Clients (${countClients ?? 0})`}
              />
            </div>

            <div className="flex flex-1 gap-2">
              <Input
                type="search"
                name="q"
                defaultValue={q || ""}
                placeholder="Rechercher par nom…"
              />
              {type && type !== "tous" && (
                <input type="hidden" name="type" value={type} />
              )}
              <Button type="submit">Rechercher</Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Tableau des contacts */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">Contacts partenaires</CardTitle>
            <a
              href="/api/admin/export/contacts"
              className="text-sm text-primary hover:underline"
            >
              Exporter CSV →
            </a>
          </div>
          <CardDescription>
            Alimenté automatiquement à la clôture des demandes (spec §5.4)
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!contacts || contacts.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              {q || (type && type !== "tous")
                ? "Aucun contact ne correspond à votre recherche."
                : "Aucun contact pour le moment. Les contacts sont ajoutés automatiquement à la clôture des demandes."}
            </p>
          ) : (
            <>
              {/* MOBILE : cartes */}
              <div className="space-y-3 md:hidden">
                {contacts.map((contact) => (
                  <div
                    key={contact.id}
                    className="rounded-xl border border-border bg-card p-4 shadow-sm"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-semibold">{contact.nom}</p>
                      <BadgeType type={contact.type_relation} />
                    </div>
                    <p className="mt-2 text-sm">{contact.telephone || "—"}</p>
                    <p className="text-sm text-muted-foreground">
                      {contact.email || "—"}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Ajouté le{" "}
                      {new Date(contact.date_ajout).toLocaleDateString("fr-FR")}
                    </p>
                  </div>
                ))}
              </div>

              {/* DESKTOP : tableau */}
              <div className="hidden md:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nom</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Téléphone</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Ajouté le</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {contacts.map((contact) => (
                      <TableRow key={contact.id}>
                        <TableCell className="font-medium">
                          {contact.nom}
                        </TableCell>
                        <TableCell>
                          <BadgeType type={contact.type_relation} />
                        </TableCell>
                        <TableCell>{contact.telephone || "—"}</TableCell>
                        <TableCell>{contact.email || "—"}</TableCell>
                        <TableCell>
                          {new Date(contact.date_ajout).toLocaleDateString("fr-FR")}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}