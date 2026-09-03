import { redirect } from "next/navigation";
import { PublicHeader } from "@/components/public-header";
import { PublicFooter } from "@/components/public-footer";
import { VendeurApp } from "@/components/vendeur-app";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LogoutButton } from "@/components/logout-button";
import { ProfilForm } from "./profil-form";
import { createSupabaseServer } from "@/lib/supabase/server";
import { createSupabaseAdmin } from "@/lib/supabase/admin";
import { ScrollReveal } from "@/components/scroll-reveal";
import { Store, CheckCircle2, Clock, MapPin, Mail, Phone, User } from "lucide-react";

export default async function ProfilPage() {
  const supabase = await createSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/auth");

  const admin = createSupabaseAdmin();
  const { data: profil } = await admin.from("utilisateurs").select("*").eq("id", user.id).single();

  // Si boutique active → mini-site vendeur
  if (profil?.boutique_activee) {
    const { data: boutique } = await admin.from("boutiques").select("id, nom_public, adresse").eq("utilisateur_id", user.id).single();
    if (!boutique) redirect("/boutique/nouvelle");

    const { data: annonces } = await admin.from("annonces")
      .select("id, nom_produit, marque, categorie, photo_url, prix_fournisseur, prix_vente, stock_quantite, disponible, visible")
      .eq("boutique_id", boutique.id).order("created_at", { ascending: false });

    const annoncesIds = (annonces ?? []).map((a) => a.id);
    const { data: demandesRecentes } = annoncesIds.length > 0
      ? await admin.from("demandes").select("id, numero_affichage, statut, date_creation, numero_client, nom_entreprise_client, quantite")
          .in("annonce_id", annoncesIds).order("date_creation", { ascending: false }).limit(10)
      : { data: [] };

    return (
      <div className="flex min-h-screen flex-col bg-muted">
        <PublicHeader />
        <VendeurApp boutique={boutique} vendeurVerifie={profil?.verifie ?? false} annonces={annonces ?? []} demandesRecentes={demandesRecentes ?? []} pageActive="profil" profil={{ nom: profil?.nom_entreprise_ou_personne ?? null, email: profil?.email ?? null, localisation: profil?.localisation ?? null, telephone: profil?.telephone ?? user.phone ?? null }} />
        <PublicFooter />
      </div>
    );
  }

  // Sinon → Interface profil épurée et immersive
  return (
    <div className="flex min-h-screen flex-col bg-muted">
      <PublicHeader />
      
      {/* Bannière de fond immersive */}
      <div className="relative h-64 w-full overflow-hidden bg-gradient-to-br from-primary/20 via-muted to-primary/10 md:h-80">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=1600')] bg-cover bg-center opacity-20 mix-blend-multiply" />
        <div className="absolute inset-0 bg-gradient-to-t from-muted via-transparent to-transparent" />
      </div>

      <main className="relative -mt-20 flex-1 px-4 pb-12">
        <ScrollReveal delay={100}>
          <div className="mx-auto max-w-4xl space-y-6">
            
            {/* Carte Principale */}
            <Card className="border-border/50 bg-card/80 backdrop-blur-sm shadow-xl">
              <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
                <div>
                  <CardTitle className="text-2xl font-bold">Mon Espace Personnel</CardTitle>
                </div>
                <Badge variant={profil?.verifie ? "success" : "warning"} className="px-3 py-1 text-sm">
                  {profil?.verifie ? <><CheckCircle2 className="mr-1 h-4 w-4" /> Vérifié</> : <><Clock className="mr-1 h-4 w-4" /> En attente de vérification</>}
                </Badge>
              </CardHeader>
              <CardContent className="space-y-6 pt-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="flex items-center gap-3 rounded-lg bg-muted/50 p-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary"><User className="h-5 w-5" /></div>
                    <div><p className="text-xs text-muted-foreground">Nom</p><p className="font-semibold">{profil?.nom_entreprise_ou_personne || "Non renseigné"}</p></div>
                  </div>
                  <div className="flex items-center gap-3 rounded-lg bg-muted/50 p-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary"><Phone className="h-5 w-5" /></div>
                    <div><p className="text-xs text-muted-foreground">Téléphone</p><p className="font-semibold">{profil?.telephone ?? user.phone ?? "Non renseigné"}</p></div>
                  </div>
                  <div className="flex items-center gap-3 rounded-lg bg-muted/50 p-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary"><Mail className="h-5 w-5" /></div>
                    <div><p className="text-xs text-muted-foreground">Email</p><p className="font-semibold">{profil?.email || "Non renseigné"}</p></div>
                  </div>
                  <div className="flex items-center gap-3 rounded-lg bg-muted/50 p-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary"><MapPin className="h-5 w-5" /></div>
                    <div><p className="text-xs text-muted-foreground">Localisation</p><p className="font-semibold">{profil?.localisation || "Non renseignée"}</p></div>
                  </div>
                </div>

                <div className="rounded-xl border border-primary/20 bg-primary/5 p-5">
                  <div className="flex items-center gap-3 mb-3">
                    <Store className="h-6 w-6 text-primary" />
                    <h3 className="text-lg font-bold">Votre Boutique</h3>
                  </div>
                  <p className="text-sm text-muted-foreground mb-4">
                    Activez votre boutique pour commencer à publier vos annonces et toucher des clients dans toute l'Afrique. 
                    <br/><span className="text-xs italic">Vos informations restent confidentielles et ne sont utilisées que par l'équipe De-Lect pour la vérification.</span>
                  </p>
                  {!profil?.boutique_activee ? (
                    <a href="/boutique/nouvelle" className="inline-flex w-full items-center justify-center rounded-lg bg-primary px-6 py-3 text-base font-semibold text-primary-foreground shadow-lg transition-all hover:bg-primary/90 hover:shadow-xl sm:w-auto">
                      Activer ma boutique gratuitement
                    </a>
                  ) : (
                    <a href="/catalogue" className="inline-flex w-full items-center justify-center rounded-lg border-2 border-primary bg-transparent px-6 py-3 text-base font-semibold text-primary transition-all hover:bg-primary hover:text-primary-foreground sm:w-auto">
                      Gérer mon catalogue
                    </a>
                  )}
                </div>

                <div className="pt-4 border-t border-border">
                  <LogoutButton />
                </div>
              </CardContent>
            </Card>

            {/* Carte de mise à jour */}
            <ScrollReveal delay={200}>
              <Card className="border-border/50 shadow-lg">
                <CardHeader>
                  <CardTitle>Mettre à jour mes informations</CardTitle>
                  <CardDescription>Ces données sont cruciales pour que l'équipe De-Lect puisse vous recontacter rapidement lors d'une demande.</CardDescription>
                </CardHeader>
                <CardContent>
                  <ProfilForm initial={{ nom_entreprise_ou_personne: profil?.nom_entreprise_ou_personne ?? null, email: profil?.email ?? null, localisation: profil?.localisation ?? null }} />
                </CardContent>
              </Card>
            </ScrollReveal>

          </div>
        </ScrollReveal>
      </main>
      <PublicFooter />
    </div>
  );
}