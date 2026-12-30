import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { createSupabaseAdmin } from "@/lib/supabase/admin";
import { createSupabaseServer } from "@/lib/supabase/server";
import { translations } from "@/lib/translations";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

type Props = { params: Promise<{ id: string }> };

function doneCount(statut: string): number {
  switch (statut) {
    case "creee":
    case "a_traiter":
      return 1;
    case "stock_confirme":
    case "lien_envoye":
      return 2;
    case "payee":
    case "en_livraison":
      return 3;
    case "cloturee":
      return 5;
    default:
      return 1;
  }
}

export default async function DemandePage({ params }: Props) {
  const { id } = await params;
  const supabase = await createSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  
  // 1. Récupération de la langue et des traductions
  const cookieStore = await cookies();
  const lang = (cookieStore.get("marchecentral_lang")?.value as 'fr' | 'en') || 'fr';
  const t = translations[lang];
  const token = cookieStore.get("marchecentral_conv_token")?.value ?? null;

  const admin = createSupabaseAdmin();
  const { data: demande } = await admin
    .from("demandes")
    .select("id, utilisateur_id, statut, numero_affichage, quantite, annonces(nom_produit, photo_url, prix_vente, boutiques(nom_public))")
    .eq("id", id)
    .single();

  if (!demande) redirect("/");

  let autorise = false;
  if (user && demande.utilisateur_id === user.id) {
    autorise = true;
  } else if (token) {
    const { data: conv } = await admin
      .from("conversations")
      .select("id")
      .eq("demande_id", id)
      .eq("token", token)
      .maybeSingle();
    autorise = !!conv;
  }
  if (!autorise) redirect("/");

  const annonce = demande.annonces as any;
  const boutique = Array.isArray(annonce?.boutiques) ? annonce?.boutiques?.[0] : annonce?.boutiques;

  const annulee = demande.statut.startsWith("annulee");
  const done = annulee ? doneCount("creee") : doneCount(demande.statut);

  // 2. Définition des étapes traduites
  const etapesTraduites = [
    t.demande.created,
    t.demande.stockConfirme,
    t.demande.payee,
    t.demande.enLivraison,
    t.demande.cloturee,
  ];

  return (
    <main className="min-h-screen bg-muted p-4 md:p-8">
      <div className="mx-auto max-w-md space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold">{t.demande.title}</h1>
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">
              {t.demande.number} {demande.numero_affichage}
            </span>
            {annulee ? (
              <Badge variant="destructive">{t.demande.annulee}</Badge>
            ) : demande.statut === "cloturee" ? (
              <Badge variant="success">{t.demande.cloturee}</Badge>
            ) : (
              <Badge variant="warning">{t.demande.aTraiter}</Badge>
            )}
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t.demande.product}</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center gap-3">
            {annonce?.photo_url ? (
              <img src={annonce.photo_url} alt={annonce.nom_produit} className="h-16 w-16 rounded-md object-cover" />
            ) : (
              <div className="h-16 w-16 rounded-md bg-muted" />
            )}
            <div className="flex-1 text-sm">
              <p className="font-semibold">{annonce?.nom_produit}</p>
              <p className="text-xs text-muted-foreground">
                {t.product.seller} : {boutique?.nom_public ?? "—"}
              </p>
              <p className="mt-1 text-sm font-bold">
                {annonce?.prix_vente?.toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-US')} FCFA
              </p>
            </div>
          </CardContent>
        </Card>

        {annulee && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {t.demande.annulee}
            {demande.statut === "annulee_rupture_stock"
              ? " : " + (lang === 'fr' ? "aucun vendeur ne dispose actuellement de ce produit." : "no seller currently has this product.")
              : " : " + (lang === 'fr' ? "le paiement n'a pas été reçu dans le délai imparti." : "payment was not received within the allotted time.")}
          </div>
        )}

        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t.demande.title}</CardTitle>
            <CardDescription>
              {t.demande.waitAgent}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {etapesTraduites.map((label, i) => {
              const estFaite = i < done;
              const estActive = i === done && !annulee && done < 5;
              return (
                <div key={label} className="flex items-center gap-3">
                  <span
                    className={
                      estFaite
                        ? "flex h-6 w-6 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground"
                        : estActive
                          ? "flex h-6 w-6 items-center justify-center rounded-full border-2 border-primary text-xs font-bold text-primary"
                          : "flex h-6 w-6 items-center justify-center rounded-full border border-border text-xs text-muted-foreground"
                    }
                  >
                    {estFaite ? "✓" : i + 1}
                  </span>
                  <span
                    className={
                      estFaite || estActive
                        ? "text-sm font-medium"
                        : "text-sm text-muted-foreground"
                    }
                  >
                    {label}
                  </span>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>
    </main>
  );
}