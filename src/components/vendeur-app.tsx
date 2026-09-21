"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ProfilForm } from "@/app/profil/profil-form";
import { LogoutButton } from "@/components/logout-button";
import { BoutiqueEditForm } from "@/components/boutique-edit-form";
import Image from "next/image";

type Annonce = {
  id: string;
  nom_produit: string;
  marque: string | null;
  categorie: string;
  photo_url: string | null;
  prix_fournisseur: number;
  prix_vente: number;
  stock_quantite: number;
  disponible: boolean;
  visible: boolean;
};

type DemandeSurProduit = {
  id: string;
  numero_affichage: string;
  statut: string;
  date_creation: string;
  numero_client: string | null;
  nom_entreprise_client: string | null;
  quantite: number;
};

type ProfilInfo = {
  nom: string | null;
  email: string | null;
  localisation: string | null;
  telephone: string | null;
};

type Props = {
  boutique: { id: string; nom_public: string; adresse: string | null; secteur_activite?: string }; // <-- AJOUT ICI
  vendeurVerifie: boolean;
  annonces: Annonce[];
  demandesRecentes: DemandeSurProduit[];
  pageActive: "catalogue" | "profil" | "boutique";
  profil: ProfilInfo;
};

function StatutBadge({ statut }: { statut: string }) {
  switch (statut) {
    case "creee":
    case "a_traiter":
      return <Badge variant="warning">À traiter</Badge>;
    case "stock_confirme":
    case "lien_envoye":
      return <Badge variant="warning">En cours</Badge>;
    case "payee":
    case "en_livraison":
      return <Badge variant="success">Payée</Badge>;
    case "cloturee":
      return <Badge variant="secondary">Clôturée</Badge>;
    default:
      return <Badge variant="secondary">{statut}</Badge>;
  }
}

export function VendeurApp({
  boutique,
  vendeurVerifie,
  annonces,
  demandesRecentes,
  pageActive,
  profil,
}: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [filter, setFilter] = useState("");

  const filtered = annonces.filter((a) =>
    a.nom_produit.toLowerCase().includes(filter.toLowerCase()),
  );
  const selected = annonces.find((a) => a.id === selectedId) ?? null;

  const total = annonces.length;
  const enLigne = annonces.filter((a) => a.disponible && a.stock_quantite > 0).length;
  const rupture = total - enLigne;

  async function toggleDisponible(id: string, current: boolean) {
    startTransition(async () => {
      const res = await fetch(`/api/vendeur/annonces/${id}/toggle`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ disponible: !current }),
      });
      if (res.ok) router.refresh();
    });
  }

  async function supprimer(id: string) {
    if (!confirm("Supprimer définitivement cette annonce ?")) return;
    startTransition(async () => {
      const res = await fetch(`/api/vendeur/annonces/${id}/supprimer`, { method: "POST" });
      if (res.ok) {
        if (selectedId === id) setSelectedId(null);
        router.refresh();
      }
    });
  }

  return (
    <div className="min-h-screen bg-muted">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">

        {/* En-tête boutique */}
        <div className="mb-6 rounded-2xl border border-border bg-card p-4 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary via-primary/90 to-primary/70 text-lg font-black text-primary-foreground">
                {boutique.nom_public.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-base font-bold sm:text-lg">{boutique.nom_public}</p>
                <div className="mt-1 flex items-center gap-1.5">
                  {vendeurVerifie ? (
                    <>
                      <div className="flex h-4 w-4 items-center justify-center rounded-full bg-green-500/20">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="h-2.5 w-2.5 text-green-600"><polyline points="20 6 9 17 4 12" /></svg>
                      </div>
                      <span className="text-xs font-medium text-green-600">Vendeur vérifié</span>
                    </>
                  ) : (
                    <Badge variant="warning" className="text-[10px]">En attente de vérification</Badge>
                  )}
                </div>
              </div>
            </div>

            {/* LOGIQUE CONDITIONNELLE POUR LE BOUTON D'AJOUT */}
            {(() => {
              const secteur = (boutique as any).secteur_activite?.toLowerCase() || "";
              const estVehicule = secteur.includes("vehicule") || secteur.includes("auto") || secteur.includes("location");
              const estService = secteur.includes("service") || secteur.includes("prestataire");

              if (estVehicule) {
                return (
                  <Link href="/catalogue/nouvelle-vehicule" className="flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4"><path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2" /><circle cx="7" cy="17" r="2" /><circle cx="17" cy="17" r="2" /></svg>
                    Nouveau véhicule
                  </Link>
                );
              }

              if (estService) {
                return (
                  <Link href="/catalogue/nouveau-service" className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" /></svg>
                    Nouveau service
                  </Link>
                );
              }

              return (
                <Link href="/catalogue/nouvelle" className="flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4"><path d="M5 12h14" /><path d="M12 5v14" /></svg>
                  Nouveau produit
                </Link>
              );
            })()}
            
          </div>
        </div>

        {/* Navigation par onglets */}
        <div className="mb-6 flex gap-2 rounded-xl border border-border bg-card p-1">
          <Link href="/catalogue" className={`flex-1 rounded-lg px-3 py-2.5 text-center text-sm font-semibold transition-colors ${pageActive === "catalogue" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-accent"}`}>Catalogue</Link>
          <Link href="/boutique" className={`flex-1 rounded-lg px-3 py-2.5 text-center text-sm font-semibold transition-colors ${pageActive === "boutique" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-accent"}`}>Boutique</Link>
          <Link href="/profil" className={`flex-1 rounded-lg px-3 py-2.5 text-center text-sm font-semibold transition-colors ${pageActive === "profil" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-accent"}`}>Profil</Link>
        </div>

        <div className="flex flex-col gap-6 lg:flex-row">

          {/* Sidebar Desktop (cachée sur mobile) */}
          {pageActive === "catalogue" && (
            <aside className="hidden w-full lg:block lg:w-80 lg:shrink-0">
              <div className="rounded-2xl border border-border bg-card">
                <div className="border-b border-border p-4">
                  <input type="search" value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Filtrer le catalogue…" className="h-9 w-full rounded-lg border border-input bg-background px-3 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20" />
                </div>
                <div className="max-h-[600px] overflow-y-auto p-2">
                  {filtered.length === 0 ? (
                    <p className="px-3 py-6 text-center text-xs text-muted-foreground">{total === 0 ? "Aucun produit." : "Aucun résultat."}</p>
                  ) : (
                    <ul className="space-y-1">
                      {filtered.map((a) => (
                        <li key={a.id}>
                          <button type="button" onClick={() => setSelectedId(a.id)} className={`group flex w-full items-center gap-3 rounded-xl p-2 text-left transition-colors ${selectedId === a.id ? "bg-primary/10 ring-2 ring-primary" : "hover:bg-accent"}`}>
                            <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-muted">
                              {a.photo_url ? ( <Image src={a.photo_url} alt={a.nom_produit} fill sizes="100px" className="object-cover" /> ) : <div className="flex h-full w-full items-center justify-center text-[10px] text-muted-foreground">{a.categorie.charAt(0)}</div>}
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-semibold">{a.nom_produit}</p>
                              <div className="mt-0.5 flex items-center gap-1.5">
                                <span className="text-xs font-bold text-primary">{a.prix_vente.toLocaleString("fr-FR")}</span>
                                <span className="text-[10px] text-muted-foreground">FCFA</span>
                                <span className={`ml-auto h-2 w-2 rounded-full ${a.disponible && a.stock_quantite > 0 ? "bg-green-500" : "bg-red-500"}`} />
                              </div>
                            </div>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </aside>
          )}

          {/* Zone de contenu principale */}
          <main className="min-w-0 flex-1 space-y-6">
            {pageActive === "catalogue" && (
              <>
                {/* Statistiques */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <Card><CardHeader className="pb-2"><CardTitle className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4"><path d="m7.5 4.27 9 5.15" /><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" /></svg>Total</CardTitle></CardHeader><CardContent><p className="text-3xl font-black">{total}</p><p className="text-xs text-muted-foreground">produits catalogués</p></CardContent></Card>
                  <Card className="border-green-500/20 bg-green-500/5"><CardHeader className="pb-2"><CardTitle className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-green-700"><div className="h-2 w-2 animate-pulse rounded-full bg-green-500" />En ligne</CardTitle></CardHeader><CardContent><p className="text-3xl font-black text-green-700">{enLigne}</p><p className="text-xs text-muted-foreground">visibles sur Marché Central</p></CardContent></Card>
                  <Card className="border-red-500/20 bg-red-500/5"><CardHeader className="pb-2"><CardTitle className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-red-700"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4"><circle cx="12" cy="12" r="10" /><line x1="12" x2="12" y1="8" y2="12" /><line x1="12" x2="12.01" y1="16" y2="16" /></svg>Rupture</CardTitle></CardHeader><CardContent><p className="text-3xl font-black text-red-700">{rupture}</p><p className="text-xs text-muted-foreground">à réapprovisionner</p></CardContent></Card>
                </div>

                {/* Liste des produits pour MOBILE */}
                <div className="lg:hidden space-y-4">
                  <div className="relative">
                    <input type="search" value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Rechercher dans le catalogue…" className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20" />
                  </div>
                  
                  {filtered.length === 0 ? (
                    <div className="rounded-xl border border-border bg-card p-8 text-center">
                      <p className="text-sm text-muted-foreground">{total === 0 ? "Aucun produit. Créez votre première annonce." : "Aucun produit ne correspond au filtre."}</p>
                    </div>
                  ) : (
                    <div className="grid gap-4 sm:grid-cols-2">
                      {filtered.map((a) => (
                        <Card key={a.id} className="overflow-hidden">
                          <div className="flex gap-3 p-3">
                            <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-muted">
                              {a.photo_url ? (
                                <Image
                                  src={a.photo_url}
                                  alt={a.nom_produit}
                                  fill
                                  sizes="200px"
                                  className="object-cover"
                                />
                              ) : (
                                <div className="flex h-full w-full items-center justify-center text-xs text-muted-foreground">{a.categorie.charAt(0)}</div>
                              )}
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-semibold">{a.nom_produit}</p>
                              <p className="text-xs text-muted-foreground mb-1">{a.categorie}</p>
                              <div className="flex items-center justify-between">
                                <span className="text-sm font-bold text-primary">{a.prix_vente.toLocaleString("fr-FR")} FCFA</span>
                                <span className={`h-2 w-2 rounded-full ${a.disponible && a.stock_quantite > 0 ? "bg-green-500" : "bg-red-500"}`} title={a.disponible && a.stock_quantite > 0 ? "En stock" : "Rupture"} />
                              </div>
                            </div>
                          </div>
                          <div className="border-t border-border bg-muted/30 p-3 flex flex-wrap gap-2">
                            <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-medium hover:bg-accent">
                              <input type="checkbox" checked={a.visible} onChange={() => toggleDisponible(a.id, a.visible)} disabled={isPending} className="h-4 w-4 accent-primary" />
                              Visible
                            </label>
                            <Link href={`/catalogue/${a.id}/modifier`} className="flex-1 text-center rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-semibold hover:bg-accent">
                              Modifier
                            </Link>
                            <button type="button" onClick={() => supprimer(a.id)} disabled={isPending} className="flex-1 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50">
                              Supprimer
                            </button>
                          </div>
                        </Card>
                      ))}
                    </div>
                  )}
                </div>

                {/* Détails produit sélectionné (Desktop uniquement) ou Liste des demandes */}
                <div className="hidden lg:block">
                  {selected ? (
                    <Card>
                      <div className="border-b border-border p-4 sm:p-6">
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                          <div className="flex items-start gap-4">
                            <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-muted sm:h-24 sm:w-24">
                              {selected.photo_url ? (
                                <Image
                                  src={selected.photo_url}
                                  alt={selected.nom_produit}
                                  fill
                                  className="object-cover"
                                />
                              ) : (
                                <div className="flex h-full w-full items-center justify-center text-muted-foreground">—</div>
                              )}
                            </div>
                            <div>
                              <p className="text-xs font-semibold uppercase tracking-wide text-primary">{selected.categorie}</p>
                              <h2 className="text-lg font-bold sm:text-2xl">{selected.nom_produit}</h2>
                              {selected.marque && <p className="text-sm text-muted-foreground">{selected.marque}</p>}
                            </div>
                          </div>
                          <button type="button" onClick={() => setSelectedId(null)} className="self-start rounded-lg p-2 text-muted-foreground hover:bg-accent hover:text-foreground" aria-label="Fermer">
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
                          </button>
                        </div>
                      </div>
                      <CardContent className="space-y-6 p-4 sm:p-6">
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                          <div className="rounded-xl bg-muted p-4">
                            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Prix fournisseur</p>
                            <p className="mt-1 text-xl font-bold">{selected.prix_fournisseur.toLocaleString("fr-FR")} FCFA</p>
                            <p className="text-xs text-muted-foreground">Privé — jamais visible du client</p>
                          </div>
                          <div className="rounded-xl bg-primary/5 p-4">
                            <p className="text-xs font-semibold uppercase tracking-wide text-primary">Prix public</p>
                            <p className="mt-1 text-xl font-bold text-primary">{selected.prix_vente.toLocaleString("fr-FR")} FCFA</p>
                            <p className="text-xs text-muted-foreground">Marge incluse automatique</p>
                          </div>
                          <div className="rounded-xl bg-muted p-4">
                            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Stock</p>
                            <p className="mt-1 text-xl font-bold">{selected.stock_quantite} unité{selected.stock_quantite > 1 ? "s" : ""}</p>
                            <p className="text-xs text-muted-foreground">{selected.stock_quantite > 0 ? "Disponible" : "En rupture"}</p>
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-3 border-t border-border pt-6">
                          <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-border px-4 py-3 hover:bg-accent">
                            <span className="text-sm font-medium">Disponible</span>
                            <input type="checkbox" checked={selected.visible} onChange={() => toggleDisponible(selected.id, selected.visible)} disabled={isPending} className="h-5 w-5 accent-primary" />
                          </label>
                          <Link href={`/catalogue/${selected.id}/modifier`} className="rounded-xl border border-border bg-card px-4 py-3 text-sm font-semibold hover:bg-accent">Modifier</Link>
                          <button type="button" onClick={() => supprimer(selected.id)} disabled={isPending} className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50">Supprimer</button>
                        </div>
                      </CardContent>
                    </Card>
                  ) : (
                    <Card>
                      <CardHeader className="border-b border-border">
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-lg">Demandes sur vos produits</CardTitle>
                          <Badge variant="secondary">{demandesRecentes.length} récente{demandesRecentes.length > 1 ? "s" : ""}</Badge>
                        </div>
                      </CardHeader>
                      <CardContent className="p-0">
                        {demandesRecentes.length === 0 ? (
                          <div className="flex flex-col items-center justify-center py-16 text-center">
                            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted">
                              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="h-8 w-8 text-muted-foreground"><path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3" /></svg>
                            </div>
                            <p className="text-sm font-medium">Aucune demande pour l'instant</p>
                            <p className="mt-1 text-xs text-muted-foreground">Les demandes d'achat sur vos produits apparaîtront ici.</p>
                          </div>
                        ) : (
                          <ul className="divide-y divide-border">
                            {demandesRecentes.map((d) => (
                              <li key={d.id} className="p-4 hover:bg-muted/50">
                                <Link href={`/admin/demandes/${d.id}`} className="flex items-center justify-between gap-4">
                                  <div className="min-w-0 flex-1">
                                    <p className="font-semibold">{d.numero_affichage}</p>
                                    <p className="mt-0.5 text-xs text-muted-foreground">{d.nom_entreprise_client ?? d.numero_client ?? "Client"} · Qté {d.quantite} · {new Date(d.date_creation).toLocaleDateString("fr-FR")}</p>
                                  </div>
                                  <StatutBadge statut={d.statut} />
                                </Link>
                              </li>
                            ))}
                          </ul>
                        )}
                      </CardContent>
                    </Card>
                  )}
                </div>
              </>
            )}

            {/* PAGE PROFIL */}
            {pageActive === "profil" && (
              <Card>
                <CardHeader className="border-b border-border">
                  <CardTitle className="text-lg">Mon profil</CardTitle>
                  <p className="text-sm text-muted-foreground">Ces informations servent à la mise en relation par l'équipe Marché Central. Elles ne sont jamais visibles publiquement.</p>
                </CardHeader>
                <CardContent className="space-y-6 p-4 sm:p-6">
                  <div className="rounded-xl bg-muted p-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Informations actuelles</p>
                    <div className="mt-3 space-y-2">
                      <div className="flex items-center justify-between"><span className="text-sm font-medium">Téléphone</span><span className="text-sm text-muted-foreground">{profil.telephone ?? "—"}</span></div>
                      <div className="flex items-center justify-between"><span className="text-sm font-medium">Email</span><span className="text-sm text-muted-foreground">{profil.email ?? "—"}</span></div>
                      <div className="flex items-center justify-between"><span className="text-sm font-medium">Localisation</span><span className="text-sm text-muted-foreground">{profil.localisation ?? "—"}</span></div>
                    </div>
                  </div>
                  <div>
                    <h3 className="mb-4 text-base font-semibold">Modifier mon profil</h3>
                    <ProfilForm initial={{ nom_entreprise_ou_personne: profil.nom, email: profil.email, localisation: profil.localisation }} />
                  </div>
                  <div className="border-t border-border pt-6"><LogoutButton /></div>
                </CardContent>
              </Card>
            )}

            {/* PAGE BOUTIQUE */}
            {pageActive === "boutique" && (
              <Card>
                <CardHeader className="border-b border-border">
                  <CardTitle className="text-lg">Ma boutique</CardTitle>
                  <p className="text-sm text-muted-foreground">Ces informations sont visibles publiquement sur Marché Central.</p>
                </CardHeader>
                <CardContent className="space-y-6 p-4 sm:p-6">
                  <div className="rounded-xl bg-muted p-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Statut de vérification</p>
                    <div className="mt-2 flex items-center gap-2">
                      {vendeurVerifie ? (
                        <><div className="flex h-5 w-5 items-center justify-center rounded-full bg-green-500/20"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="h-3 w-3 text-green-600"><polyline points="20 6 9 17 4 12" /></svg></div><span className="text-sm font-medium text-green-600">Boutique vérifiée — annonces visibles publiquement</span></>
                      ) : (
                        <><Badge variant="warning">En attente de vérification</Badge><span className="text-xs text-muted-foreground">Vos annonces seront visibles après l'appel de vérification De-Lect.</span></>
                      )}
                    </div>
                  </div>
                  <BoutiqueEditForm
                    boutiqueId={boutique.id}
                    initialNom={boutique.nom_public}
                    initialAdresse={boutique.adresse ?? null}
                    initialTheme={(boutique as any).theme_couleur ?? null}
                    initialSecteur={(boutique as any).secteur_activite ?? "vente_materiel"}
                  />
                </CardContent>
              </Card>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}