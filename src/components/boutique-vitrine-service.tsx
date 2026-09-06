import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { 
  MapPin, 
  CheckCircle2, 
  MessageSquare, 
  Clock, 
  Shield,
  Car,
  Home,
  Wrench,
  Truck,
  Users,
  Fuel,
  Settings,
  Maximize,
  Calendar,
  Package
} from "lucide-react";
import Link from "next/link";
import { ScrollReveal } from "@/components/scroll-reveal";

type Annonce = {
  id: string;
  nom_produit: string;
  marque: string | null;
  photo_url: string | null;
  categorie: string;
  prix_vente: number;
  description?: string | null;
};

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
  secteurActivite: string;
  annonces: Annonce[];
};

const CONFIG_SERVICES: Record<string, { 
  titre: string; 
  sousTitre: string; 
  icone: React.ElementType;
  cta: string; 
  message: string;
  labelProduit: string;
}> = {
  location_voiture: {
    titre: "Location de véhicules",
    sousTitre: "Louez le véhicule adapté à vos besoins",
    icone: Car,
    cta: "Réserver un véhicule",
    message: "Bonjour, je souhaite louer un véhicule pour...",
    labelProduit: "Véhicules disponibles",
  },
  demenagement: {
    titre: "Service de déménagement",
    sousTitre: "Déménagez en toute sérénité",
    icone: Truck,
    cta: "Demander un devis déménagement",
    message: "Bonjour, je souhaite un devis pour un déménagement...",
    labelProduit: "Formules de déménagement",
  },
  prestataire_service: {
    titre: "Prestataire de services",
    sousTitre: "Des professionnels à votre service",
    icone: Wrench,
    cta: "Demander un devis",
    message: "Bonjour, j'ai besoin d'un professionnel pour...",
    labelProduit: "Services proposés",
  },
  location_salle: {
    titre: "Location de salle",
    sousTitre: "Espaces pour vos événements",
    icone: Home,
    cta: "Réserver une salle",
    message: "Bonjour, je souhaite réserver une salle pour...",
    labelProduit: "Salles disponibles",
  },
};

// Composant carte adapté pour location de voitures
function CarteVoiture({ annonce, couleurTheme }: { annonce: Annonce; couleurTheme: string }) {
  return (
    <Card className="overflow-hidden border-border/50 hover:shadow-xl transition-all group">
      <div className="relative aspect-video overflow-hidden bg-muted">
        {annonce.photo_url ? (
          <img 
            src={`${annonce.photo_url}?width=600&format=webp&quality=80`} 
            alt={annonce.nom_produit}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <Car className="h-16 w-16 text-muted-foreground/30" />
          </div>
        )}
        <Badge className="absolute top-3 right-3 bg-white/90 text-foreground border-0">
          {annonce.categorie}
        </Badge>
      </div>
      <CardContent className="p-4 space-y-3">
        <div>
          <h3 className="font-bold text-lg">{annonce.nom_produit}</h3>
          {annonce.marque && <p className="text-sm text-muted-foreground">{annonce.marque}</p>}
        </div>
        <div className="flex items-center justify-between pt-2 border-t border-border/50">
          <div>
            <p className="text-2xl font-black" style={{ color: couleurTheme }}>
              {annonce.prix_vente.toLocaleString("fr-FR")} FCFA
            </p>
            <p className="text-xs text-muted-foreground">par jour</p>
          </div>
          <Link 
            href={`/negocier/${annonce.id}?type=reservation&message=${encodeURIComponent("Bonjour, je souhaite réserver ce véhicule : " + annonce.nom_produit)}`}
            className="rounded-lg px-4 py-2 text-sm font-semibold text-white transition-all hover:scale-105"
            style={{ backgroundColor: couleurTheme }}
          >
            Réserver
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}

// Composant carte adapté pour location de salles
function CarteSalle({ annonce, couleurTheme }: { annonce: Annonce; couleurTheme: string }) {
  return (
    <Card className="overflow-hidden border-border/50 hover:shadow-xl transition-all group">
      <div className="relative aspect-video overflow-hidden bg-muted">
        {annonce.photo_url ? (
          <img 
            src={`${annonce.photo_url}?width=600&format=webp&quality=80`} 
            alt={annonce.nom_produit}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <Home className="h-16 w-16 text-muted-foreground/30" />
          </div>
        )}
        <Badge className="absolute top-3 right-3 bg-white/90 text-foreground border-0">
          {annonce.categorie}
        </Badge>
      </div>
      <CardContent className="p-4 space-y-3">
        <div>
          <h3 className="font-bold text-lg">{annonce.nom_produit}</h3>
          {annonce.description && (
            <p className="text-sm text-muted-foreground line-clamp-2">{annonce.description}</p>
          )}
        </div>
        <div className="flex items-center justify-between pt-2 border-t border-border/50">
          <div>
            <p className="text-2xl font-black" style={{ color: couleurTheme }}>
              {annonce.prix_vente.toLocaleString("fr-FR")} FCFA
            </p>
            <p className="text-xs text-muted-foreground">par jour</p>
          </div>
          <Link 
            href={`/negocier/${annonce.id}?type=reservation&message=${encodeURIComponent("Bonjour, je souhaite réserver cette salle : " + annonce.nom_produit)}`}
            className="rounded-lg px-4 py-2 text-sm font-semibold text-white transition-all hover:scale-105"
            style={{ backgroundColor: couleurTheme }}
          >
            Réserver
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}

// Composant carte adapté pour prestataires de services
function CartePrestation({ annonce, couleurTheme }: { annonce: Annonce; couleurTheme: string }) {
  return (
    <Card className="border-border/50 hover:shadow-lg transition-all">
      <CardContent className="p-5 space-y-3">
        <div className="flex items-start gap-3">
          <div 
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl"
            style={{ backgroundColor: `${couleurTheme}15` }}
          >
            <Wrench className="h-6 w-6" style={{ color: couleurTheme }} />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-lg">{annonce.nom_produit}</h3>
            {annonce.marque && <p className="text-sm text-muted-foreground">{annonce.marque}</p>}
          </div>
        </div>
        {annonce.description && (
          <p className="text-sm text-muted-foreground line-clamp-3">{annonce.description}</p>
        )}
        <div className="flex items-center justify-between pt-3 border-t border-border/50">
          <div>
            <p className="text-xl font-black" style={{ color: couleurTheme }}>
              {annonce.prix_vente.toLocaleString("fr-FR")} FCFA
            </p>
            <p className="text-xs text-muted-foreground">à partir de</p>
          </div>
          <Link 
            href={`/negocier/${annonce.id}?type=devis&message=${encodeURIComponent("Bonjour, j'ai besoin de ce service : " + annonce.nom_produit)}`}
            className="rounded-lg px-4 py-2 text-sm font-semibold text-white transition-all hover:scale-105"
            style={{ backgroundColor: couleurTheme }}
          >
            Demander
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}

// Composant carte adapté pour déménagement
function CarteDemenagement({ annonce, couleurTheme }: { annonce: Annonce; couleurTheme: string }) {
  return (
    <Card className="border-border/50 hover:shadow-lg transition-all">
      <CardContent className="p-5 space-y-3">
        <div className="flex items-start gap-3">
          <div 
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl"
            style={{ backgroundColor: `${couleurTheme}15` }}
          >
            <Truck className="h-6 w-6" style={{ color: couleurTheme }} />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-lg">{annonce.nom_produit}</h3>
            {annonce.marque && <p className="text-sm text-muted-foreground">{annonce.marque}</p>}
          </div>
        </div>
        {annonce.description && (
          <p className="text-sm text-muted-foreground line-clamp-3">{annonce.description}</p>
        )}
        <div className="flex items-center justify-between pt-3 border-t border-border/50">
          <div>
            <p className="text-xl font-black" style={{ color: couleurTheme }}>
              {annonce.prix_vente.toLocaleString("fr-FR")} FCFA
            </p>
            <p className="text-xs text-muted-foreground">forfait</p>
          </div>
          <Link 
            href={`/negocier/${annonce.id}?type=devis&message=${encodeURIComponent("Bonjour, je souhaite un devis pour : " + annonce.nom_produit)}`}
            className="rounded-lg px-4 py-2 text-sm font-semibold text-white transition-all hover:scale-105"
            style={{ backgroundColor: couleurTheme }}
          >
            Devis
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}

export function BoutiqueVitrineService({ boutique, categories, couleurTheme, secteurActivite, annonces }: Props) {
  const config = CONFIG_SERVICES[secteurActivite] || CONFIG_SERVICES.prestataire_service;
  const IconePrincipale = config.icone;

  // Fonction pour rendre la carte adaptée au secteur
  function renderCarte(annonce: Annonce) {
    switch (secteurActivite) {
      case "location_voiture":
        return <CarteVoiture key={annonce.id} annonce={annonce} couleurTheme={couleurTheme} />;
      case "location_salle":
        return <CarteSalle key={annonce.id} annonce={annonce} couleurTheme={couleurTheme} />;
      case "demenagement":
        return <CarteDemenagement key={annonce.id} annonce={annonce} couleurTheme={couleurTheme} />;
      case "prestataire_service":
      default:
        return <CartePrestation key={annonce.id} annonce={annonce} couleurTheme={couleurTheme} />;
    }
  }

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
            <div className="flex items-center gap-3 mb-2">
              <IconePrincipale className="h-8 w-8 text-white" />
              <h1 className="text-3xl md:text-5xl font-black text-white tracking-tight drop-shadow-lg">
                {boutique.nom_public}
              </h1>
            </div>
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

      {/* 2. SECTION ANNONCES/PRODUITS ADAPTÉS */}
      {annonces.length > 0 && (
        <ScrollReveal delay={100}>
          <div>
            <h2 className="text-2xl md:text-3xl font-bold mb-6">{config.labelProduit}</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {annonces.map((annonce) => renderCarte(annonce))}
            </div>
          </div>
        </ScrollReveal>
      )}

      {/* 3. INFOS PRATIQUES */}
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
              href={`/negocier/${boutique.id}?type=devis&message=${encodeURIComponent(config.message)}`}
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