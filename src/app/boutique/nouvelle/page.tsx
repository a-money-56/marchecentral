import { redirect } from "next/navigation";
import { createSupabaseServer } from "@/lib/supabase/server";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BoutiqueForm } from "./boutique-form";
import { ScrollReveal } from "@/components/scroll-reveal";
import { CheckCircle, ShieldCheck, TrendingUp, Globe } from "lucide-react";

export default async function NouvelleBoutiquePage() {
  const supabase = await createSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/auth");

  const { data: profil } = await supabase.from("utilisateurs").select("boutique_activee").eq("id", user.id).single();

  if (profil?.boutique_activee) redirect("/boutique");

  const avantages = [
    { icon: TrendingUp, title: "100% Gratuit", desc: "Aucun frais d'inscription, d'abonnement ou de commission cachée." },
    { icon: Globe, title: "Visibilité Afrique", desc: "Votre matériel est exposé à des acheteurs au Cameroun et dans toute la sous-région." },
    { icon: ShieldCheck, title: "Vérifié & Sécurisé", desc: "De-Lect vérifie chaque boutique pour garantir la confiance et protéger votre identité." },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-muted">
      <main className="flex flex-1 items-center justify-center p-4 md:p-8">
        <div className="mx-auto grid w-full max-w-6xl gap-8 lg:grid-cols-2 lg:items-start">
          
          {/* Colonne Gauche : Réassurance et Bénéfices */}
          <ScrollReveal direction="right">
            <div className="space-y-8 py-8 lg:pr-8">
              <div>
                <h1 className="text-3xl font-black tracking-tight text-foreground md:text-4xl">
                  Développez votre activité avec <span className="text-primary">Marché Central</span>
                </h1>
3.                <p className="mt-4 text-lg text-muted-foreground leading-relaxed">
                  Rejoignez le réseau de professionnels du BTP, de l'électricité, de la plomberie et des télécoms. 
                  Nous nous occupons de la négociation, du paiement et de la logistique. Vous ne faites que confirmer le stock.
                </p>
              </div>

              <div className="space-y-4">
                {avantages.map((item, idx) => (
                  <div key={idx} className="flex items-start gap-4 rounded-xl bg-card p-4 shadow-sm transition-all hover:shadow-md border border-border/50">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                      <item.icon className="h-6 w-6" />
                    </div>
                    <div>
                      <h3 className="font-bold text-foreground">{item.title}</h3>
                      <p className="text-sm text-muted-foreground mt-1">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="rounded-lg bg-primary/5 border border-primary/20 p-4 flex items-start gap-3">
                <CheckCircle className="h-5 w-5 text-primary mt-0.5 shrink-0" />
                <p className="text-sm text-muted-foreground">
                  <strong className="text-foreground">Le modèle Dropshipping Inversé :</strong> 
                  Vous ne payez jamais rien. De-Lect achète votre matériel au prix que vous fixez, et le revend avec sa propre marge. 
                  Vous êtes payé intégralement après chaque vente confirmée.
                </p>
 is a placeholder for the actual text. I will use the exact text from the prompt.
                </p>
              </div>
            </div>
          </ScrollReveal>

          {/* Colonne Droite : Le Formulaire */}
          <ScrollReveal direction="left" delay={200}>
            <Card className="border-border/50 shadow-xl bg-card/80 backdrop-blur-sm">
              <CardHeader className="border-b border-border/50 bg-muted/30">
                <CardTitle className="text-2xl">Activer ma boutique</CardTitle>
                <CardDescription>
                  Remplissez ces informations pour soumettre votre boutique à l'équipe de vérification De-Lect.
                </CardDescription>
              </CardHeader>
              <CardContent className="p-6">
                <BoutiqueForm userId={user.id} />
              </CardContent>
            </Card>
          </ScrollReveal>

        </div>
      </main>
    </div>
  );
}