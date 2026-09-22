// Assure-toi que ce fichier est sauvegardé en UTF-8 dans ton éditeur !

export const CATEGORIES_DICT: Record<string, { fr: string; en: string }> = {
  "Vêtements & Accessoires": { fr: "Vêtements & Accessoires", en: "Clothing & Accessories" },
  "Électronique grand public": { fr: "Électronique grand public", en: "Consumer Electronics" },
  "Sports & Loisirs": { fr: "Sports & Loisirs", en: "Sports & Leisure" },
  "Produits de beauté": { fr: "Produits de beauté", en: "Beauty Products" },
  "Bijoux, Lunettes & Montres": { fr: "Bijoux, Lunettes & Montres", en: "Jewelry, Glasses & Watches" },
  "Maison & Jardin": { fr: "Maison & Jardin", en: "Home & Garden" },
  "Vêtements de sport & Plein air": { fr: "Vêtements de sport & Plein air", en: "Sportswear & Outdoors" },
  "Chaussures & Accessoires": { fr: "Chaussures & Accessoires", en: "Shoes & Accessories" },
  "Bagages, Sacs, Étuis": { fr: "Bagages, Sacs, Étuis", en: "Luggage, Bags & Cases" },
  "Emballage & Impression": { fr: "Emballage & Impression", en: "Packaging & Printing" },
  "Parents, Enfants & Jouets": { fr: "Parents, Enfants & Jouets", en: "Parents, Children & Toys" },
  "Hygiène perso & Ménage": { fr: "Hygiène perso & Ménage", en: "Personal Hygiene & Household" },
  "Médical & Santé": { fr: "Médical & Santé", en: "Medical & Health" },
  "Cadeaux & Artisanat": { fr: "Cadeaux & Artisanat", en: "Gifts & Crafts" },
  "Animalerie": { fr: "Animalerie", en: "Pet Supplies" },
  "Fournitures de bureau": { fr: "Fournitures de bureau", en: "Office Supplies" },
  "Machines industrielles": { fr: "Machines industrielles", en: "Industrial Machinery" },
  "Équipements et machines commerciaux": { fr: "Équipements et machines commerciaux", en: "Commercial Equipment & Machinery" },
  "Machines pour le Bâtiment & la Construction": { fr: "Machines pour le Bâtiment & la Construction", en: "Building & Construction Machinery" },
  "Construction & Immobilier": { fr: "Construction & Immobilier", en: "Construction & Real Estate" },
  "Meubles": { fr: "Meubles", en: "Furniture" },
  "Lumière & Éclairage": { fr: "Lumière & Éclairage", en: "Light & Lighting" },
  "Électroménager": { fr: "Électroménager", en: "Home Appliances" },
  "Fournitures & Outils auto": { fr: "Fournitures & Outils auto", en: "Auto Supplies & Tools" },
  "Pièces & Accessoires pour véhicules": { fr: "Pièces & Accessoires pour véhicules", en: "Vehicle Parts & Accessories" },
  "Bricolage & Quincaillerie": { fr: "Bricolage & Quincaillerie", en: "DIY & Hardware" },
  "Énergies renouvelables": { fr: "Énergies renouvelables", en: "Renewable Energies" },
  "Équipements & Fournitures Électriques": { fr: "Équipements & Fournitures Électriques", en: "Electrical Equipment & Supplies" },
  "Sûreté & sécurité": { fr: "Sûreté & sécurité", en: "Safety & Security" },
  "Manutention": { fr: "Manutention", en: "Material Handling" },
  "Instrument & Équipement de test": { fr: "Instrument & Équipement de test", en: "Test Instruments & Equipment" },
  "Transmission d'énergie": { fr: "Transmission d'énergie", en: "Power Transmission" },
  "Composants électroniques": { fr: "Composants électroniques", en: "Electronic Components" },
  "Véhicules et transport": { fr: "Véhicules et transport", en: "Vehicles & Transport" },
  "Agriculture, Aliments & Boissons": { fr: "Agriculture, Aliments & Boissons", en: "Agriculture, Food & Beverages" },
  "Matières premières": { fr: "Matières premières", en: "Raw Materials" },
  "Services de fabrication": { fr: "Services de fabrication", en: "Manufacturing Services" },
  "Informatique & High-tech": { fr: "Informatique & High-tech", en: "IT & High-tech" }, // <-- AJOUT ICI
  "Services": { fr: "Services", en: "Services" },
};

export const CATEGORIES_FR = Object.keys(CATEGORIES_DICT);
export const CATEGORIES = CATEGORIES_FR; // Pour la compatibilité

export function getCategoryName(catFr: string, lang: 'fr' | 'en'): string {
  return CATEGORIES_DICT[catFr]?.[lang] || catFr;
}