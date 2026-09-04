import { notFound } from "next/navigation";
import { AnnonceCard } from "@/components/annonce-card";
import { PublicHeader } from "@/components/public-header";
import { PublicFooter } from "@/components/public-footer";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { ScrollReveal } from "@/components/scroll-reveal";
import { createSupabaseAdmin } from "@/lib/supabase/admin";
import { CheckCircle2, MapPin, Package, Layers, Wrench, ShieldCheck } from "lucide-react";

type Props = { params: Promise<{ id: string }> };

export default async function BoutiquePubliquePage({ params }: Props) {
  const { id } = await params;
  const admin = createSupabaseAdmin();

  // 1. Récupérer la boutique AVEC le theme_couleur
  const { data: boutique } = await admin
    .from("boutiques")
    .select("id, nom_public, adresse, theme_couleur, utilisateurs(verifie, nom_entreprise_ou_personne)")
    .eq("id", id)
    .maybeSingle();

  if (!boutique) notFound();

  const utilisateur = Array.isArray(boutique.utilisateurs) ? boutique.utilisateurs[0] : boutique.utilisateurs;
  if (!utilisateur?.verifie) notFound();

  // Couleur par défaut si non définie
  const couleurTheme = boutique.theme_couleur || "#1E40AF";

  const { data: annonces } = await admin
    .from("annonces")
    .select("id, nom_produit, marque, photo_url, categorie, prix_vente, boutiques(nom_public, adresse)")
    .eq("boutique_id", boutique.id)
    .eq("disponible", true)
    .order("created_at", { ascending: false });

  const list = annonces ?? [];
  const categoriesUniques = Array.from(new Set(list.map((a) => a.categorie).filter(Boolean)));
  const categoriesServices = ["Plomberie", "Électricité", "Climatisation", "Peinture", "Carrelage", "Location", "Déménagement", "Prestation"];
  const estPrestataireService = categoriesUniques.some(cat => categoriesServices.some(keyword => cat.toLowerCase().includes(keyword.toLowerCase())));

  return (
    <div className="flex min-h-screen flex-col bg-muted">
      <PublicHeader />

      {/* Bannière immersive avec la couleur du thème */}
      <div className="relative border-b border-border overflow-hidden" style={{ background: `linear-gradient(135deg, ${couleurTheme}15 0%, background 50%, ${couleurTheme}25 100%)` }}>
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:32px_32px]" />
        
        <div className="relative mx-auto max-w-7xl px-4 py-12 md:py-16">
          <ScrollReveal direction="down">
            <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div className="flex items-start gap-5">
                {/* Logo avec la couleur du thème */}
                <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl text-3xl font-black text-white shadow-lg md:h-24 md:w-24 md:text-4xl" style={{ background: `linear-gradient(135deg, ${couleurTheme}, ${couleurTheme}CC)` }}>
                  {boutique.nom_public.charAt(0).toUpperCase()}
                </div>
                
                <div className="flex-1">
                  <div className="mb-2 flex flex-wrap items-center gap-2">
                    <Badge variant="success" className="gap-1.5 px-3 py-1 text-xs font-semibold shadow-sm">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Vendeur vérifié par De-Lect
                    </Badge>
                    {estPrestataireService && (
                      <Badge variant="secondary" className="gap-1.5 px-3 py-1 text-xs font-semibold">
                        <Wrench className="h-3.5 w-3.5" />
                        Prestataire de services
                      </Badge>
                    )}
                  </div>
                  
                  <h1 className="text-3xl font-black tracking-tight text-foreground md:text-4xl lg:text-5xl">{boutique.nom_public}</h1>
                  {boutique.adresse && (
                    <div className="mt-3 flex items-center gap-2 text-sm font-medium text-muted-foreground">
                      <MapPin className="h-4 w-4" style={{ color: couleurTheme }} />
                      {boutique.adresse}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex gap-3 self-start md:self-center">
                <Card className="min-w-[120px] border-border/50 bg-card/80 backdrop-blur-sm shadow-sm">
                  <CardContent className="flex flex-col items-center justify-center p-4">
                    <Package className="mb-2 h-6 w-6" style={{ color: couleurTheme }} />
                    <p className="text-2xl font-black text-foreground">{list.length}</p>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Produits</p>
                  </CardContent>
                </Card>
                <Card className="min-w-[120px] border-border/50 bg-card/80 backdrop-blur-sm shadow-sm">
                  <CardContent className="flex flex-col items-center justify-center p-4">
                    <Layers className="mb-2 h-6 w-6" style={{ color: couleurTheme }} />
                    <p className="text-2xl font-black text-foreground">{categoriesUniques.length}</p>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Catégories</p>
                  </CardContent>
                </Card>
              </div>
            </div>
          </ScrollReveal>

          {estPrestataireService && (
            <ScrollReveal delay={200}>
              <div className="mt-8 rounded-xl border p-5 md:p-6" style={{ borderColor: `${couleurTheme}30`, backgroundColor: `${couleurTheme}08` }}>
                <div className="flex items-start gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full" style={{ backgroundColor: `${couleurTheme}20`, color: couleurTheme }}>
                    <ShieldCheck className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-foreground">Prestation de service vérifiée</h3>
                    <p className="mt-1 text-sm text-muted-foreground leading-relaxed">
                      Cette entreprise est un prestataire de services vérifié par notre équipe. Pour toute demande, notre agent IA recueillera vos besoins spécifiques avant qu'un expert De-Lect ne confirme la faisabilité.
                    </p>
                  </div>
                </div>
              </div>
            </ScrollReveal>
          )}
        </div>
      </div>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10">
        <ScrollReveal delay={100}>
          {list.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl bg-card p-16 text-center shadow-sm border border-border/50">
              <Package className="mb-4 h-12 w-12 text-muted-foreground/50" />
              <h3 className="text-lg font-semibold text-foreground">Aucun produit disponible</h3>
            </div>
          ) : (
            <>
              <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-foreground">Catalogue de {boutique.nom_public}</h2>
                  <p className="text-sm text-muted-foreground mt-1">Explorez les produits et services disponibles.</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
                {list.map((a, index) => (
                  <ScrollReveal key={a.id} delay={index * 50}>
                    <AnnonceCard annonce={a} />
                  </ScrollReveal>
                ))}
              </div>
            </>
          )}
        </ScrollReveal>
      </main>
      <PublicFooter />
    </div>
  );
}