import { createSupabaseAdmin } from "@/lib/supabase/admin";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default async function AdminStatistiquesPage() {
  const admin = createSupabaseAdmin();

  // CA encaissé (demandes payées + clôturées)
  const { data: demandesPayees } = await admin
    .from("demandes")
    .select("annonces(prix_vente, prix_fournisseur)")
    .in("statut", ["payee", "cloturee"]);

  let caTotal = 0;
  let margeTotale = 0;

  for (const d of demandesPayees ?? []) {
    const annonce: any = Array.isArray(d.annonces) ? d.annonces[0] : d.annonces;
    if (annonce?.prix_vente) {
      caTotal += Number(annonce.prix_vente);
      const marge = Number(annonce.prix_vente) - Number(annonce.prix_fournisseur ?? 0);
      margeTotale += marge;
    }
  }

  // Demandes par jour (14 derniers jours)
  const quatorzeJoursAgo = new Date();
  quatorzeJoursAgo.setDate(quatorzeJoursAgo.getDate() - 14);

  const { data: demandesRecentes } = await admin
    .from("demandes")
    .select("date_creation")
    .gte("date_creation", quatorzeJoursAgo.toISOString())
    .order("date_creation", { ascending: true });

  const parJour = new Map<string, number>();
  for (const d of demandesRecentes ?? []) {
    const jour = new Date(d.date_creation).toLocaleDateString("fr-FR");
    parJour.set(jour, (parJour.get(jour) ?? 0) + 1);
  }

  // Top vendeurs (par demandes clôturées)
  const { data: demandesCloturees } = await admin
    .from("demandes")
    .select("annonces(boutiques(utilisateur_id, nom_public))")
    .eq("statut", "cloturee");

  const parVendeur = new Map<string, { nom: string; count: number }>();
  for (const d of demandesCloturees ?? []) {
    const annonce: any = Array.isArray(d.annonces) ? d.annonces[0] : d.annonces;
    const boutique: any = Array.isArray(annonce?.boutiques)
      ? annonce?.boutiques?.[0]
      : annonce?.boutiques;
    const uid = boutique?.utilisateur_id;
    const nom = boutique?.nom_public ?? "—";
    if (uid) {
      const existant = parVendeur.get(uid);
      parVendeur.set(uid, { nom, count: (existant?.count ?? 0) + 1 });
    }
  }

  const topVendeurs = Array.from(parVendeur.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  // Compteurs par statut
  const { data: toutesDemandes } = await admin
    .from("demandes")
    .select("statut");

  const parStatut = new Map<string, number>();
  for (const d of toutesDemandes ?? []) {
    parStatut.set(d.statut, (parStatut.get(d.statut) ?? 0) + 1);
  }

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold">Statistiques globales</h1>

      {/* KPIs principaux */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Chiffre d'affaires
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-primary">
              {caTotal.toLocaleString("fr-FR")} FCFA
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Marge estimée
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-primary">
              {margeTotale.toLocaleString("fr-FR")} FCFA
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total demandes
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">{toutesDemandes?.length ?? 0}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Demandes clôturées
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              {parStatut.get("cloturee") ?? 0}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Graphique demandes/jour */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Demandes par jour (14 derniers jours)</CardTitle>
        </CardHeader>
        <CardContent>
          {parJour.size === 0 ? (
            <p className="text-sm text-muted-foreground">
              Aucune demande dans les 14 derniers jours
            </p>
          ) : (
            <div className="space-y-2">
              {Array.from(parJour.entries()).map(([jour, count]) => (
                <div key={jour} className="flex items-center gap-2">
                  <span className="w-24 text-sm text-muted-foreground">{jour}</span>
                  <div className="flex-1">
                    <div
                      className="h-6 rounded bg-primary"
                      style={{ width: `${Math.min(100, count * 20)}%` }}
                    />
                  </div>
                  <span className="w-8 text-right text-sm font-medium">{count}</span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Top vendeurs */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Top 5 vendeurs (par demandes clôturées)</CardTitle>
        </CardHeader>
        <CardContent>
          {topVendeurs.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Aucune demande clôturée pour le moment
            </p>
          ) : (
            <div className="space-y-2">
              {topVendeurs.map((v, i) => (
                <div key={i} className="flex items-center justify-between rounded-md bg-muted p-3">
                  <div>
                    <p className="font-medium">{v.nom}</p>
                    <p className="text-xs text-muted-foreground">
                      {v.count} demande{v.count > 1 ? "s" : ""} clôturée{v.count > 1 ? "s" : ""}
                    </p>
                  </div>
                  <Badge variant="success">{v.count}</Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Compteurs par statut */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Répartition par statut</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from(parStatut.entries())
              .sort((a, b) => b[1] - a[1])
              .map(([statut, count]) => (
                <div key={statut} className="flex items-center justify-between rounded-md bg-muted p-3">
                  <span className="text-sm capitalize">{statut.replace(/_/g, " ")}</span>
                  <Badge>{count}</Badge>
                </div>
              ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}