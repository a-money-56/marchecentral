import { PublicHeader } from "@/components/public-header";
import { PublicFooter } from "@/components/public-footer";
import { FicheCatalogueServices } from "@/components/fiche-catalogue-services";

const categoriesDemo = [
  {
    nom: "CONSTRUCTION & MAÇONNERIE",
    icon: "️",
    prestataires: [
      {
        id: "demo-macon-1",
        nom: "Jean-Pierre Mbarga",
        specialite: "Maçonnerie générale",
        photo_profil: "https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800&q=80",
        photos_realisations: [
          "https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=1200&q=90",
          "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?w=800&q=80",
          "https://images.unsplash.com/photo-1590496793929-36417d3117de?w=800&q=80",
        ],
        description: "Maçon professionnel avec 15 ans d'expérience dans la construction résidentielle et commerciale. Spécialisé dans les fondations, murs porteurs, et finitions de qualité.",
        annees_experience: 15,
        zone_intervention: "Douala et périphérie (50 km)",
        disponibilite: "Disponible",
        tarif: "À partir de 15 000 FCFA/m²",
        competences: [
          { label: "Maçonnerie traditionnelle", niveau: "Expert" },
          { label: "Béton armé", niveau: "Expert" },
          { label: "Enduits et crépis", niveau: "Avancé" },
          { label: "Carrelage", niveau: "Avancé" },
          { label: "Lecture de plans", niveau: "Expert" },
        ],
        certifications: [
          "CAP Maçonnerie (Cameroun)",
          "Formation sécurité chantier",
          "Certification béton armé",
        ],
        points_forts: [
          "Respect des délais garantis",
          "Devis détaillé et transparent",
          "Équipe de 5 ouvriers qualifiés",
          "Matériel professionnel inclus",
        ],
      },
    ],
  },
  {
    nom: "CARRELAGE & REVÊTEMENTS",
    icon: "🔷",
    prestataires: [
      {
        id: "demo-carreleur-1",
        nom: "Patrick Essomba",
        specialite: "Carreleur professionnel",
        photo_profil: "https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=800&q=80",
        photos_realisations: [
          "https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=1200&q=90",
          "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80",
          "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800&q=80",
        ],
        description: "Carreleur spécialisé dans la pose de carrelage sol et mural, faïence, mosaïque. Travail soigné et finitions impeccables pour salles de bain, cuisines et espaces commerciaux.",
        annees_experience: 10,
        zone_intervention: "Douala, Yaoundé",
        disponibilite: "Disponible",
        tarif: "À partir de 8 000 FCFA/m²",
        competences: [
          { label: "Pose carrelage sol", niveau: "Expert" },
          { label: "Pose faïence murale", niveau: "Expert" },
          { label: "Mosaïque décorative", niveau: "Avancé" },
          { label: "Jointoiement", niveau: "Expert" },
          { label: "Découpe précise", niveau: "Expert" },
        ],
        certifications: [
          "Formation carreleur (Cameroun)",
          "Certification étanchéité salles de bain",
        ],
        points_forts: [
          "Finitions parfaites",
          "Conseil en choix de matériaux",
          "Nettoyage chantier inclus",
          "Garantie 2 ans sur la pose",
        ],
      },
    ],
  },
  {
    nom: "PEINTURE & DÉCORATION",
    icon: "",
    prestataires: [
      {
        id: "demo-peintre-1",
        nom: "Marc Ndoumbé",
        specialite: "Peintre en bâtiment",
        photo_profil: "https://images.unsplash.com/photo-1562259949-e8e7689d7828?w=800&q=80",
        photos_realisations: [
          "https://images.unsplash.com/photo-1562259949-e8e7689d7828?w=1200&q=90",
          "https://images.unsplash.com/photo-1589939705387-3518b9feb77c?w=800&q=80",
          "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=800&q=80",
        ],
        description: "Peintre professionnel spécialisé dans la peinture intérieure et extérieure, décoration murale, et traitement des surfaces. Conseils en couleurs et finitions haut de gamme.",
        annees_experience: 12,
        zone_intervention: "Douala et région",
        disponibilite: "Disponible",
        tarif: "À partir de 5 000 FCFA/m²",
        competences: [
          { label: "Peinture intérieure", niveau: "Expert" },
          { label: "Peinture extérieure", niveau: "Expert" },
          { label: "Effets décoratifs", niveau: "Avancé" },
          { label: "Préparation surfaces", niveau: "Expert" },
          { label: "Conseil couleurs", niveau: "Avancé" },
        ],
        certifications: [
          "CAP Peinture (Cameroun)",
          "Formation techniques décoratives",
        ],
        points_forts: [
          "Peintures de qualité professionnelle",
          "Protection mobilier incluse",
          "Respect des délais",
          "Devis gratuit sous 24h",
        ],
      },
    ],
  },
  {
    nom: "PLOMBERIE & SANITAIRE",
    icon: "🔧",
    prestataires: [
      {
        id: "demo-plombier-1",
        nom: "Samuel Kotto",
        specialite: "Plombier chauffagiste",
        photo_profil: "https://images.unsplash.com/photo-1607472586893-edb57bdc0e39?w=800&q=80",
        photos_realisations: [
          "https://images.unsplash.com/photo-1607472586893-edb57bdc0e39?w=1200&q=90",
          "https://images.unsplash.com/photo-1585704032915-c3400ca199e7?w=800&q=80",
          "https://images.unsplash.com/photo-1600566752355-35792bedcfea?w=800&q=80",
        ],
        description: "Plombier qualifié pour installation, réparation et dépannage de systèmes de plomberie, chauffage, et sanitaires. Intervention rapide pour urgences.",
        annees_experience: 18,
        zone_intervention: "Douala, Bonabéri, Kribi",
        disponibilite: "Disponible",
        tarif: "À partir de 10 000 FCFA/h",
        competences: [
          { label: "Installation sanitaire", niveau: "Expert" },
          { label: "Dépannage urgences", niveau: "Expert" },
          { label: "Chauffage eau", niveau: "Avancé" },
          { label: "Détection fuites", niveau: "Expert" },
          { label: "Rénovation salles de bain", niveau: "Avancé" },
        ],
        certifications: [
          "CAP Plomberie (Cameroun)",
          "Certification gaz",
          "Formation sécurité",
        ],
        points_forts: [
          "Intervention d'urgence 7j/7",
          "Devis gratuit avant travaux",
          "Garantie pièces et main d'œuvre",
          "Matériel professionnel",
        ],
      },
    ],
  },
  {
    nom: "RÉPARATION & MAINTENANCE",
    icon: "⚙️",
    prestataires: [
      {
        id: "demo-reparateur-1",
        nom: "Emmanuel Talla",
        specialite: "Technicien électroménager",
        photo_profil: "https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=800&q=80",
        photos_realisations: [
          "https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=1200&q=90",
          "https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?w=800&q=80",
          "https://images.unsplash.com/photo-1581092335397-9583eb92d232?w=800&q=80",
        ],
        description: "Technicien spécialisé dans la réparation de tous types d'électroménager : réfrigérateurs, machines à laver, climatiseurs, fours. Diagnostic rapide et réparation efficace.",
        annees_experience: 14,
        zone_intervention: "Douala et environs",
        disponibilite: "Disponible",
        tarif: "À partir de 8 000 FCFA/intervention",
        competences: [
          { label: "Réfrigérateurs", niveau: "Expert" },
          { label: "Machines à laver", niveau: "Expert" },
          { label: "Climatiseurs", niveau: "Avancé" },
          { label: "Fours et micro-ondes", niveau: "Avancé" },
          { label: "Diagnostic électronique", niveau: "Expert" },
        ],
        certifications: [
          "Formation électroménager (Cameroun)",
          "Certification froid et climatisation",
        ],
        points_forts: [
          "Diagnostic gratuit",
          "Pièces de rechange disponibles",
          "Intervention à domicile",
          "Garantie 3 mois sur réparation",
        ],
      },
    ],
  },
];

export default function DemoCatalogueServicesPage() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <PublicHeader />
      
      <main className="flex-1 mx-auto w-full max-w-7xl px-4 py-8">
        {/* Bandeau d'information */}
        <div className="mb-8 bg-blue-50 border-l-4 border-blue-600 p-5">
          <p className="font-bold text-blue-900 mb-1">📋 Page de démonstration — Prestataires de services</p>
          <p className="text-sm text-blue-800 leading-relaxed">
            Ceci est un exemple de catalogue professionnel pour les prestataires de services sur Marché Central. 
            Chaque prestataire dispose d'une fiche détaillée avec portfolio de réalisations, compétences, certifications et tarifs.
          </p>
          <p className="mt-2 text-xs text-blue-700 font-medium">
            💡 Cliquez sur une carte pour voir le portfolio complet et demander un devis via WhatsApp.
          </p>
        </div>

        <FicheCatalogueServices
          themeCouleur="bleu"
          categories={categoriesDemo}
          nomBoutique="SERVICES PRO CAMEROUN"
          telephone="690874086"
        />
      </main>

      <PublicFooter />
    </div>
  );
}