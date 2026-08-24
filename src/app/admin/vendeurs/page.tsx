import Link from "next/link";
import { createSupabaseAdmin } from "@/lib/supabase/admin";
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
import { VerifierButton } from "./verifier-button";
import { BannirButton } from "./bannir-button";
import { PhotoViewer } from "./photo-viewer";

type Props = { searchParams: Promise<{ filtre?: string }> };

function extraireBoutique(b: unknown): any {
  return Array.isArray(b) ? b[0] : b;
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

export default async function AdminVendeursPage({ searchParams }: Props) {
  const { filtre } = await searchParams;
  const admin = createSupabaseAdmin();

  const { data: vendeurs } = await admin
    .from("utilisateurs")
    .select(
      "id, nom_entreprise_ou_personne, telephone, email, localisation, verifie, boutiques(id, nom_public, adresse, bannie, photo_1_url, photo_2_url, annonces(id, nom_produit, disponible))",
    )
    .eq("boutique_activee", true);

  const { data: demandesCloturees } = await admin
    .from("demandes")
    .select("annonces(boutiques(utilisateur_id))")
    .eq("statut", "cloturee");

  const confiance = new Map<string, number>();
  for (const d of demandesCloturees ?? []) {
    const annonce: any = Array.isArray((d as any).annonces)
      ? (d as any).annonces[0]
      : (d as any).annonces;
    const boutique: any = Array.isArray(annonce?.boutiques)
      ? annonce?.boutiques?.[0]
      : annonce?.boutiques;
    const uid = boutique?.utilisateur_id;
    if (uid) confiance.set(uid, (confiance.get(uid) ?? 0) + 1);
  }

  const enrichis = (vendeurs ?? []).map((v: any) => {
    const boutique = extraireBoutique(v.boutiques);
    const annonces = Array.isArray(boutique?.annonces) ? boutique.annonces : [];
    return {
      id: v.id as string,
      nom: (v.nom_entreprise_ou_personne as string) ?? "—",
      telephone: v.telephone as string | null,
      email: v.email as string | null,
      verifie: Boolean(v.verifie),
      boutiqueNom: boutique?.nom_public ?? "—",
      boutiqueAdresse: boutique?.adresse ?? null,
      boutiqueId: (boutique?.id as string) ?? null,
      bannie: Boolean(boutique?.bannie),
      photo1Url: (boutique?.photo_1_url as string | null) ?? null,
      photo2Url: (boutique?.photo_2_url as string | null) ?? null,
      nbAnnonces: annonces.length,
      nbCloturees: confiance.get(v.id) ?? 0,
    };
  });

  const nbAttente = enrichis.filter((v) => !v.verifie).length;
  const nbVerifies = enrichis.filter((v) => v.verifie).length;

  let list = enrichis;
  if (filtre === "attente") list = list.filter((v) => !v.verifie);
  if (filtre === "verifies") list = list.filter((v) => v.verifie);

  list.sort((a, b) => {
    if (a.verifie !== b.verifie) return a.verifie ? 1 : -1;
    return b.nbCloturees - a.nbCloturees;
  });

  // Construit la liste de photos d'un vendeur (filtre les URLs vides)
  function photosDe(v: (typeof enrichis)[number]) {
    const photos: { url: string; label: string }[] = [];
    if (v.photo1Url) photos.push({ url: v.photo1Url, label: "Photo 1 de la boutique" });
    if (v.photo2Url) photos.push({ url: v.photo2Url, label: "Photo 2 de la boutique" });
    return photos;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">Vendeurs</h1>
        <p className="text-sm text-muted-foreground">
          {nbAttente} en attente · {nbVerifies} vérifié(s)
        </p>
      </div>

      <div className="rounded-md bg-accent p-3 text-sm text-accent-foreground">
        Vérification (spec §7) : appelez le vendeur pour confirmer que l'entreprise
        existe et détient le stock annoncé. « Marquer vérifié » rend ses annonces
        immédiatement visibles publiquement.
      </div>

      <div className="flex flex-wrap gap-2">
        <FilterLink
          href="/admin/vendeurs"
          active={!filtre || filtre === "tous"}
          label={`Tous (${enrichis.length})`}
        />
        <FilterLink
          href="/admin/vendeurs?filtre=attente"
          active={filtre === "attente"}
          label={`À vérifier (${nbAttente})`}
        />
        <FilterLink
          href="/admin/vendeurs?filtre=verifies"
          active={filtre === "verifies"}
          label={`Vérifiés (${nbVerifies})`}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Boutiques de la plateforme</CardTitle>
          <CardDescription>
            Tri : non vérifiés d'abord, puis par demandes clôturées (confiance)
          </CardDescription>
        </CardHeader>
        <CardContent>
          {list.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              Aucun vendeur dans ce filtre.
            </p>
          ) : (
            <>
              {/* MOBILE : cartes */}
              <div className="space-y-3 md:hidden">
                {list.map((v) => (
                  <div
                    key={v.id}
                    className="rounded-xl border border-border bg-card p-4 shadow-sm"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-semibold">{v.nom}</p>
                      {v.bannie ? (
                        <Badge variant="destructive">Bannie</Badge>
                      ) : v.verifie ? (
                        <Badge variant="success">Vérifié</Badge>
                      ) : (
                        <Badge variant="warning">À vérifier</Badge>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {v.email ?? "—"}
                    </p>
                    <p className="mt-1 text-sm">{v.telephone ?? "—"}</p>
                    <p className="mt-2 text-sm font-medium">{v.boutiqueNom}</p>
                    {v.boutiqueAdresse && (
                      <p className="text-xs text-muted-foreground">
                        📍 {v.boutiqueAdresse}
                      </p>
                    )}

                    {/* Photos de la boutique */}
                    <div className="mt-2">
                      <p className="mb-1 text-xs font-medium text-muted-foreground">
                        Photos de la boutique
                      </p>
                      <PhotoViewer photos={photosDe(v)} />
                    </div>

                    <p className="mt-2 text-xs text-muted-foreground">
                      {v.nbAnnonces} annonce(s) · {v.nbCloturees} clôturée(s)
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <VerifierButton
                        vendeurId={v.id}
                        nom={v.nom}
                        verifie={v.verifie}
                      />
                      {v.boutiqueId && (
                        <BannirButton
                          vendeurId={v.id}
                          nom={v.nom}
                          bannie={v.bannie}
                        />
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* DESKTOP : tableau */}
              <div className="hidden md:block">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Vendeur</TableHead>
                      <TableHead>Téléphone</TableHead>
                      <TableHead>Boutique</TableHead>
                      <TableHead>Photos</TableHead>
                      <TableHead>Annonces</TableHead>
                      <TableHead>Confiance</TableHead>
                      <TableHead>Statut</TableHead>
                      <TableHead className="w-44">Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {list.map((v) => (
                      <TableRow key={v.id}>
                        <TableCell>
                          <p className="font-medium">{v.nom}</p>
                          <p className="text-xs text-muted-foreground">
                            {v.email ?? "—"}
                          </p>
                        </TableCell>
                        <TableCell>{v.telephone ?? "—"}</TableCell>
                        <TableCell>
                          <p>{v.boutiqueNom}</p>
                          {v.boutiqueAdresse && (
                            <p className="text-xs text-muted-foreground">
                              📍 {v.boutiqueAdresse}
                            </p>
                          )}
                        </TableCell>
                        <TableCell>
                          <PhotoViewer photos={photosDe(v)} />
                        </TableCell>
                        <TableCell>{v.nbAnnonces}</TableCell>
                        <TableCell>{v.nbCloturees} clôturée(s)</TableCell>
                        <TableCell>
                          {v.bannie ? (
                            <Badge variant="destructive">Bannie</Badge>
                          ) : v.verifie ? (
                            <Badge variant="success">Vérifié</Badge>
                          ) : (
                            <Badge variant="warning">À vérifier</Badge>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-col gap-2">
                            <VerifierButton
                              vendeurId={v.id}
                              nom={v.nom}
                              verifie={v.verifie}
                            />
                            {v.boutiqueId && (
                              <BannirButton
                                vendeurId={v.id}
                                nom={v.nom}
                                bannie={v.bannie}
                              />
                            )}
                          </div>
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