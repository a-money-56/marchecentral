import { PublicHeader } from "@/components/public-header";
import { PublicFooter } from "@/components/public-footer";
import { FicheCataloguePro } from "@/components/fiche-catalogue-pro";

const categoriesDemo = [
  {
    nom: "NOS SUV",
    logo_marque: "HAVAL",
    produits: [
      {
        id: "demo-haval-h9",
        nom: "HAVAL H9",
        sous_titre: "SUV Premium 7 places — Lander Luxe",
        photo_principale: "https://images.unsplash.com/photo-1606611013016-969c19ba27bb?w=1200&q=90",
        photos: [
          "https://images.unsplash.com/photo-1606611013016-969c19ba27bb?w=1200&q=90", // Extérieur avant
          "https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=800&q=80", // Intérieur
          "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=800&q=80", // Côté droit
          "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800&q=80", // Arrière
          "https://images.unsplash.com/photo-1617788138017-80ad40651399?w=800&q=80", // Côté gauche
          "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&q=80", // Détail
        ],
        prix: 25000000,
        garantie: "5 ans / 150 000 km",
        disponibilite: "En stock",
        caracteristiques: [
          { label: "Puissance moteur", valeur: "218 CH" },
          { label: "Énergie", valeur: "Essence" },
          { label: "Transmission", valeur: "Automatique 8 rapports" },
          { label: "Nombre de places", valeur: "7" },
          { label: "Nombre de portes", valeur: "5" },
          { label: "Type de carrosserie", valeur: "SUV" },
          { label: "Caméra", valeur: "360° + capteurs de stationnement" },
          { label: "Intérieur", valeur: "Cuir premium" },
          { label: "Climatisation", valeur: "Automatique tri-zone" },
          { label: "Système audio", valeur: "Premium 9 haut-parleurs" },
          { label: "Navigation", valeur: "GPS intégré avec écran tactile" },
          { label: "Airbags", valeur: "6 (frontaux, latéraux, rideaux)" },
          { label: "ABS / ESP", valeur: "Oui" },
          { label: "Régulateur de vitesse", valeur: "Adaptatif" },
          { label: "Jantes", valeur: "19 pouces alliage" },
          { label: "Phares", valeur: "Full LED avec feux de jour" },
          { label: "Toit ouvrant", valeur: "Électrique panoramique" },
          { label: "Volume du coffre", valeur: "780 L (sièges rabattus : 2 100 L)" },
          { label: "Consommation mixte", valeur: "9.5 L/100 km" },
          { label: "Capacité du réservoir", valeur: "80 L" },
          { label: "Poids à vide", valeur: "2 150 kg" },
          { label: "Finition", valeur: "Lander Luxe" },
        ],
        points_forts: [
          "Design imposant et élégant",
          "Technologies de pointe",
          "Confort exceptionnel pour 7 passagers",
          "Sécurité maximale avec caméra 360°"
        ],
      },
    ],
  },
  {
    nom: "NOS SUV",
    logo_marque: "TANK",
    produits: [
      {
        id: "demo-tank-300",
        nom: "TANK 300",
        sous_titre: "SUV Tout-terrain — Premium",
        photo_principale: "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=1200&q=90",
        photos: [
          "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=1200&q=90",
          "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=800&q=80",
          "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800&q=80",
          "https://images.unsplash.com/photo-1617788138017-80ad40651399?w=800&q=80",
        ],
        prix: 18000000,
        garantie: "5 ans / 150 000 km",
        disponibilite: "En stock",
        caracteristiques: [
          { label: "Puissance moteur", valeur: "217 CH" },
          { label: "Énergie", valeur: "Essence" },
          { label: "Transmission", valeur: "Automatique 8 rapports" },
          { label: "Nombre de places", valeur: "5" },
          { label: "Nombre de portes", valeur: "5" },
          { label: "Type de carrosserie", valeur: "SUV Tout-terrain" },
          { label: "Caméra", valeur: "360°" },
          { label: "Intérieur", valeur: "Cuir" },
          { label: "Climatisation", valeur: "Automatique bi-zone" },
          { label: "Système audio", valeur: "Premium 8 haut-parleurs" },
          { label: "Navigation", valeur: "GPS intégré" },
          { label: "Airbags", valeur: "6" },
          { label: "ABS / ESP", valeur: "Oui" },
          { label: "Mode tout-terrain", valeur: "7 modes (sable, boue, neige...)" },
          { label: "Jantes", valeur: "18 pouces alliage" },
          { label: "Phares", valeur: "Full LED" },
          { label: "Volume du coffre", valeur: "680 L" },
          { label: "Consommation mixte", valeur: "10.2 L/100 km" },
          { label: "Capacité du réservoir", valeur: "80 L" },
          { label: "Poids à vide", valeur: "2 050 kg" },
          { label: "Finition", valeur: "Premium" },
        ],
        points_forts: [
          "Capacités tout-terrain exceptionnelles",
          "Design robuste et moderne",
          "Équipements haut de gamme",
          "Rapport qualité-prix imbattable"
        ],
      },
      {
        id: "demo-tank-500",
        nom: "TANK 500",
        sous_titre: "SUV de luxe — Prestige",
        photo_principale: "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=1200&q=90",
        photos: [
          "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=1200&q=90",
          "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=800&q=80",
          "https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=800&q=80",
          "https://images.unsplash.com/photo-1617788138017-80ad40651399?w=800&q=80",
          "https://images.unsplash.com/photo-1606611013016-969c19ba27bb?w=800&q=80",
        ],
        prix: 32000000,
        garantie: "5 ans / 150 000 km",
        disponibilite: "Sur commande (délai 4-6 semaines)",
        caracteristiques: [
          { label: "Puissance moteur", valeur: "353 CH — V6" },
          { label: "Énergie", valeur: "Essence" },
          { label: "Transmission", valeur: "Automatique 9 rapports" },
          { label: "Nombre de places", valeur: "5" },
          { label: "Nombre de portes", valeur: "5" },
          { label: "Type de carrosserie", valeur: "SUV de luxe" },
          { label: "Caméra", valeur: "360° + vision nocturne" },
          { label: "Intérieur", valeur: "Cuir Nappa" },
          { label: "Climatisation", valeur: "Automatique 4 zones" },
          { label: "Système audio", valeur: "Infinity 12 haut-parleurs" },
          { label: "Navigation", valeur: "GPS avec écran 12.3 pouces" },
          { label: "Airbags", valeur: "8" },
          { label: "ABS / ESP", valeur: "Oui" },
          { label: "Suspension", valeur: "Pneumatique adaptative" },
          { label: "Jantes", valeur: "20 pouces alliage" },
          { label: "Phares", valeur: "Matrix LED" },
          { label: "Toit ouvrant", valeur: "Panoramique électrique" },
          { label: "Sièges", valeur: "Chauffants, ventilés, massants" },
          { label: "Volume du coffre", valeur: "780 L" },
          { label: "Consommation mixte", valeur: "11.5 L/100 km" },
          { label: "Capacité du réservoir", valeur: "85 L" },
          { label: "Poids à vide", valeur: "2 450 kg" },
          { label: "Finition", valeur: "Prestige" },
        ],
        points_forts: [
          "Motorisation V6 puissante",
          "Intérieur ultra-luxueux",
          "Technologies autonomes avancées",
          "Expérience de conduite premium"
        ],
      },
      {
        id: "demo-tank-700",
        nom: "TANK 700",
        sous_titre: "SUV Hybride Rechargeable — Prestige",
        photo_principale: "https://images.unsplash.com/photo-1617788138017-80ad40651399?w=1200&q=90",
        photos: [
          "https://images.unsplash.com/photo-1617788138017-80ad40651399?w=1200&q=90",
          "https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=800&q=80",
          "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=800&q=80",
          "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800&q=80",
        ],
        prix: 45000000,
        garantie: "5 ans / 150 000 km + 8 ans batterie",
        disponibilite: "Sur commande (délai 6-8 semaines)",
        caracteristiques: [
          { label: "Puissance moteur", valeur: "480 CH (thermique + électrique)" },
          { label: "Énergie", valeur: "Essence + PHEV" },
          { label: "Autonomie électrique", valeur: "100 km" },
          { label: "Transmission", valeur: "Automatique 9 rapports" },
          { label: "Nombre de places", valeur: "5" },
          { label: "Nombre de portes", valeur: "5" },
          { label: "Type de carrosserie", valeur: "SUV hybride de luxe" },
          { label: "Caméra", valeur: "360° + vision nocturne" },
          { label: "Intérieur", valeur: "Cuir Nappa pleine fleur" },
          { label: "Climatisation", valeur: "Automatique 4 zones" },
          { label: "Système audio", valeur: "Devialet 14 haut-parleurs" },
          { label: "Navigation", valeur: "GPS avec écran 15 pouces" },
          { label: "Airbags", valeur: "10" },
          { label: "ABS / ESP", valeur: "Oui" },
          { label: "Suspension", valeur: "Pneumatique adaptative" },
          { label: "Jantes", valeur: "22 pouces alliage" },
          { label: "Phares", valeur: "Matrix LED laser" },
          { label: "Toit ouvrant", valeur: "Panoramique électrique" },
          { label: "Sièges", valeur: "Chauffants, ventilés, massants" },
          { label: "Volume du coffre", valeur: "820 L" },
          { label: "Consommation mixte", valeur: "2.5 L/100 km (hybride)" },
          { label: "Émissions CO2", valeur: "58 g/km" },
          { label: "Capacité du réservoir", valeur: "75 L + batterie 37 kWh" },
          { label: "Poids à vide", valeur: "2 650 kg" },
          { label: "Finition", valeur: "Prestige" },
        ],
        points_forts: [
          "Technologie hybride rechargeable",
          "Autonomie électrique exceptionnelle",
          "Luxe et performance combinés",
          "Émissions réduites"
        ],
      },
    ],
  },
  {
    nom: "NOS PICK-UP",
    logo_marque: "GWM",
    produits: [
      {
        id: "demo-wingle-5",
        nom: "WINGLE 5",
        sous_titre: "Pick-up professionnel — Robuste et fiable",
        photo_principale: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1200&q=90",
        photos: [
          "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1200&q=90",
          "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=800&q=80",
          "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800&q=80",
        ],
        prix: 12000000,
        garantie: "3 ans / 100 000 km",
        disponibilite: "En stock",
        caracteristiques: [
          { label: "Puissance moteur", valeur: "136 CH (Essence) / 150 CH (Diesel)" },
          { label: "Énergie", valeur: "Essence / Diesel" },
          { label: "Transmission", valeur: "Manuelle 6 rapports" },
          { label: "Nombre de places", valeur: "2 (simple) / 5 (double cabine)" },
          { label: "Nombre de portes", valeur: "2 / 4" },
          { label: "Type de carrosserie", valeur: "Pick-up" },
          { label: "Charge utile", valeur: "1 050 kg" },
          { label: "Capacité de remorquage", valeur: "2 500 kg" },
          { label: "Volume de la benne", valeur: "1 680 L" },
          { label: "Intérieur", valeur: "Tissu robuste" },
          { label: "Climatisation", valeur: "Manuelle" },
          { label: "Système audio", valeur: "Radio Bluetooth" },
          { label: "Airbags", valeur: "2 (frontaux)" },
          { label: "ABS", valeur: "Oui" },
          { label: "Direction assistée", valeur: "Oui" },
          { label: "Jantes", valeur: "16 pouces acier" },
          { label: "Phares", valeur: "Halogènes" },
          { label: "Consommation mixte", valeur: "8.5 L/100 km (Diesel)" },
          { label: "Capacité du réservoir", valeur: "76 L" },
          { label: "Poids à vide", valeur: "1 650 kg" },
          { label: "Finition", valeur: "Simple cabine / Double cabine" },
        ],
        points_forts: [
          "Robustesse et fiabilité",
          "Capacité de chargement élevée",
          "Idéal pour professionnels",
          "Excellent rapport qualité-prix"
        ],
      },
    ],
  },
];

export default function DemoCatalogueVehiculesPage() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <PublicHeader />
      
      <main className="flex-1 mx-auto w-full max-w-7xl px-4 py-8">
        {/* Bandeau d'information */}
        <div className="mb-8 bg-blue-50 border-l-4 border-blue-600 p-5">
          <p className="font-bold text-blue-900 mb-1">📋 Page de démonstration</p>
          <p className="text-sm text-blue-800 leading-relaxed">
            Ceci est un exemple de catalogue professionnel style concessionnaire automobile sur Marché Central. 
            Cliquez sur un véhicule pour voir toutes ses photos (intérieur, extérieur, côtés, arrière) et ses caractéristiques détaillées.
          </p>
          <p className="mt-2 text-xs text-blue-700 font-medium">
            💡 Chaque véhicule dispose d'une galerie complète de photos navigable avec flèches et miniatures.
          </p>
        </div>

        <FicheCataloguePro
          themeCouleur="brun"
          categories={categoriesDemo}
          nomBoutique="GWM CAMEROUN"
          telephone="690874086"
        />
      </main>

      <PublicFooter />
    </div>
  );
}