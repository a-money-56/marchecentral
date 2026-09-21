import { PublicHeader } from "@/components/public-header";
import { PublicFooter } from "@/components/public-footer";
import { FichePrestataire } from "@/components/fiche-prestataire";

const prestataireDemo = {
  id: "demo-carreleur-patrick",
  nom: "Patrick Essomba",
  specialite: "Carreleur professionnel",
  sous_titre: "Spécialiste carrelage, faïence et mosaïque — Douala & Yaoundé",
  photo_profil: "https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=400&q=80",
  photo_couverture: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1600&q=80",
  description: "Carreleur professionnel avec 10 ans d'expérience dans la pose de carrelage sol et mural, faïence et mosaïque. Je travaille aussi bien pour les particuliers que pour les professionnels (hôtels, restaurants, bureaux). Mon engagement : un travail soigné, des finitions impeccables et un respect strict des délais convenus. Je propose également un service de conseil pour le choix des matériaux adaptés à votre projet et à votre budget.",
  annees_experience: 10,
  zone_intervention: "Douala, Yaoundé et périphéries (50 km)",
  disponibilite: "Disponible" as const, // <-- CORRECTION ICI
  tarif_base: "À partir de 8 000 FCFA/m²",
  nombre_realisations: 147,
  nombre_clients: 89,
  horaires: "Lun - Sam : 7h30 - 18h00",
  telephone: "690874086",
  photos_realisations: [
    { photo: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800&q=80", titre: "Salle de bain moderne - Bonanjo" },
    { photo: "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=800&q=80", titre: "Cuisine équipée - Akwa" },
    { photo: "https://images.unsplash.com/photo-1600585154526-990dced4db0d?w=800&q=80", titre: "Salon carrelage grand format" },
    { photo: "https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?w=800&q=80", titre: "Mosaïque décorative" },
    { photo: "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=800&q=80", titre: "Terrasse extérieure" },
    { photo: "https://images.unsplash.com/photo-1600573472592-401b489a3cdc?w=800&q=80", titre: "Hall d'entrée hôtel" },
    { photo: "https://images.unsplash.com/photo-1600566752355-35792bedcfea?w=800&q=80", titre: "Salle d'eau complète" },
    { photo: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=800&q=80", titre: "Cuisine ouverte" },
  ],
  competences: [
    { label: "Pose carrelage sol", niveau: "Expert" as const },
    { label: "Pose faïence murale", niveau: "Expert" as const },
    { label: "Mosaïque décorative", niveau: "Avancé" as const },
    { label: "Jointoiement étanche", niveau: "Expert" as const },
    { label: "Découpe et ajustement", niveau: "Expert" as const },
    { label: "Étanchéité salles de bain", niveau: "Avancé" as const },
  ],
  certifications: [
    "CAP Carreleur-Mosaïste (Cameroun)",
    "Certification étanchéité pièces humides",
    "Formation sécurité chantier BTP",
    "Atelier techniques de pose grand format",
  ],
  points_forts: [
    "Finitions parfaites et joints réguliers",
    "Conseil personnalisé en choix de matériaux",
    "Nettoyage complet du chantier inclus",
    "Garantie 2 ans sur la pose",
    "Devis gratuit sous 48h",
    "Respect strict des délais convenus",
  ],
};

export default function DemoPrestatairePage() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <PublicHeader />
      
      <main className="flex-1">
        {/* Bandeau d'information */}
        <div className="bg-blue-50 border-b-2 border-blue-200 px-4 py-3">
          <div className="max-w-7xl mx-auto">
            <p className="text-xs sm:text-sm text-blue-900 font-medium">
              <span className="font-bold"> Page de démonstration</span> — Exemple de fiche prestataire sur Marché Central. 
              Chaque artisan vérifié dispose d'une vitrine professionnelle avec portfolio, compétences et contact direct.
            </p>
          </div>
        </div>

        <FichePrestataire 
          themeCouleur="bleu" 
          prestataire={prestataireDemo} 
        />
      </main>

      <PublicFooter />
    </div>
  );
}