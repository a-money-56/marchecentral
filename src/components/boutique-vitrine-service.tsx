import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { MapPin, CheckCircle2, MessageSquare, Clock, Shield } from "lucide-react";
import Link from "next/link";
import { ScrollReveal } from "@/components/scroll-reveal";

type Props = {
  boutique: {
    id: string;
    nom_public: string;
    adresse: string | null;
    theme_couleur?: string | null;
    photo_1_url?: string | null;
  };
  categories: string[];
  couleurTheme: string;
};

// Configuration des 4 types de services
const CONFIG_SERVICES = {
  location_voiture: {
    titre: "Location de véhicules",
    sousTitre: "Louez le véhicule adapté à vos besoins",
    icones: ["🚗", "🚙", "", "🏍️"],
    cta: "Réserver un véhicule",
    messageDevis: "Bonjour, je souhaite louer un véhicule pour...",
  },
  demenagement: {
    titre: "Service de déménagement",
    sousTitre: "Déménagez en toute sérénité",
    icones: ["📦", "", "🛋️", "🏠"],
    cta: "Demander un devis déménagement",
    messageDevis: "Bonjour, je souhaite un devis pour un déménagement...",
  },
  prestataire_service: {
    titre: "Prestataire de services",
    sousTitre: "Des professionnels à votre service",
    icones: ["🔧", "⚡", "🚿", "🏗️"],
    cta: "Demander un devis",
    messageDevis: "Bonjour, j'ai besoin d'un professionnel pour...",
  },
  location_salle: {
    titre: "Location de salle",
    sousTitre: "Espaces pour vos événements",
    icones: ["🎉", "", "🎊", ""],
    cta: "Réserver une salle",
    messageDevis: "Bonjour, je souhaite réserver une salle pour...",
  },
};

function detecterTypeService(categories: string[], nomBoutique: string): keyof typeof CONFIG_SERVICES {
  const texte = [...categories, nomBoutique].join(" ").toLowerCase();
  
  if (texte.includes("location") && (texte.includes("voiture") || texte.includes("véhicule") || texte.includes("auto"))) {
    return "location_voiture";
  }
  if (texte.includes("déménagement") || texte.includes("demenagement")) {
    return "demenagement";
  }
  if (texte.includes("salle") || texte.includes("événement") || texte.includes("event") || texte.includes("fête")) {
    return "location_salle";
  }
  return "prestataire_service";
}

export function BoutiqueVitrineService({ boutique, categories, couleurTheme }: Props) {
  const typeService = detecterTypeService(categories, boutique.nom_public);
  const config = CONFIG_SERVICES[typeService];

  return (
    <div className="space-y-10">
      {/* 1. HERO ÉPURÉ */}
      <ScrollReveal direction="down">
        <div 
          className="relative h-72 md:h-96 rounded-3xl overflow-hidden shadow-2xl"
          style={{ background: `linear-gradient(135deg, ${couleurTheme}30, ${couleurTheme}60)` }}
        >
          {boutique.photo_1_url && (
            <img 
              src={`${boutique.photo_1_url}?width=1400&format=webp&quality=80`} 
              alt={boutique.nom_public} 
              className="absolute inset-0 w-full h-full object-cover mix-blend-overlay opacity-50"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />
          
          <div className="absolute bottom-0 left-0 p-6 md:p-10 w-full">
            <Badge className="mb-3 bg-white/20 text-white border-0 backdrop-blur-md">
              <CheckCircle2 className="h-3 w-3 mr-1" /> Vérifié par De-Lect
            </Badge>
            <h1 className="text-3xl md:text-5xl font-black text-white tracking-tight drop-shadow-lg">
              {boutique.nom_public}
            </h1>
            <p className="mt-2 text-lg md:text-xl text-white/90 font-medium">
              {config.sousTitre}
            </p>
            {boutique.adresse && (
              <div className="mt-3 flex items-center gap-2 text-white/90 text-sm md:text-base">
                <MapPin className="h-4 w-4" />
                {boutique.adresse}
              </div>
            )}
          </div>
        </div>
      </ScrollReveal>

      {/* 2. SECTION SERVICES/PRESTATIONS */}
      <ScrollReveal delay={100}>
        <div>
          <h2 className="text-2xl md:text-3xl font-bold mb-6">Nos prestations</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {categories.map((cat, idx) => (
              <Card key={idx} className="border-border/50 hover:shadow-lg transition-shadow">
                <CardContent className="p-4 text-center">
                  <div className="text-3xl mb-2">{config.icones[idx % 4]}</div>
                  <p className="text-sm font-semibold">{cat}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </ScrollReveal>

      {/* 3. SECTION INFOS PRATIQUES */}
      <ScrollReveal delay={200}>
        <div className="grid md:grid-cols-3 gap-6">
          <Card className="border-border/50">
            <CardContent className="p-6 flex items-start gap-4">
              <Clock className="h-8 w-8 text-primary shrink-0" />
              <div>
                <h3 className="font-bold mb-1">Disponibilité</h3>
                <p className="text-sm text-muted-foreground">Sur rendez-vous</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border-border/50">
            <CardContent className="p-6 flex items-start gap-4">
              <MapPin className="h-8 w-8 text-primary shrink-0" />
              <div>
                <h3 className="font-bold mb-1">Zone d'intervention</h3>
                <p className="text-sm text-muted-foreground">{boutique.adresse || "Local"}</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border-border/50">
            <CardContent className="p-6 flex items-start gap-4">
              <Shield className="h-8 w-8 text-primary shrink-0" />
              <div>
                <h3 className="font-bold mb-1">Garantie De-Lect</h3>
                <p className="text-sm text-muted-foreground">Service vérifié et sécurisé</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </ScrollReveal>

      {/* 4. CTA DEVIS (Chat IA) */}
      <ScrollReveal delay={300}>
        <Card className="border-primary/20 bg-primary/5 shadow-lg">
          <CardContent className="p-8 md:p-12 text-center">
            <h2 className="text-2xl md:text-3xl font-bold mb-3">
              {config.cta}
            </h2>
            <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
              Notre Agent IA recueille votre demande et un employé De-Lect vous recontacte sous 24h avec un devis personnalisé.
            </p>
            <Link 
              href={`/negocier/${boutique.id}?type=devis&message=${encodeURIComponent(config.messageDevis)}`}
              className="inline-flex items-center gap-2 rounded-xl px-8 py-4 text-lg font-bold text-white shadow-xl transition-all hover:scale-105 active:scale-95"
              style={{ backgroundColor: couleurTheme }}
            >
              <MessageSquare className="h-5 w-5" />
              Démarrer la demande
            </Link>
          </CardContent>
        </Card>
      </ScrollReveal>
    </div>
  );
}