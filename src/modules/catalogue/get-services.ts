import { createSupabaseServer } from "@/lib/supabase/server";

// Catégories identifiant les prestataires et loueurs
const SERVICE_CATEGORIES = [
  "Prestataires de services",
  "Location de véhicules",
  "Location de salles & événements",
  "Services"
];

export async function getServicesBoutiques() {
  const supabase = await createSupabaseServer();
  
  // 1. Récupérer les annonces de services pour identifier les boutiques actives
  const { data: annonces } = await supabase
    .from("annonces")
    .select("boutique_id, categorie")
    .in("categorie", SERVICE_CATEGORIES)
    .eq("disponible", true);

  if (!annonces || annonces.length === 0) return [];

  // 2. Extraire les IDs uniques des boutiques et leur catégorie principale
  const uniqueBoutiqueIds = [...new Set(annonces.map(a => a.boutique_id))];
  const boutiqueCategories = new Map<string, string>();
  
  annonces.forEach(a => {
    if (!boutiqueCategories.has(a.boutique_id)) {
      boutiqueCategories.set(a.boutique_id, a.categorie);
    }
  });

  // 3. Récupérer les détails de ces boutiques (max 8 pour l'accueil)
  const { data: boutiques } = await supabase
    .from("boutiques")
    .select("id, nom_public, adresse, utilisateurs(verifie)")
    .in("id", uniqueBoutiqueIds)
    .limit(8);

  return (boutiques ?? []).map(b => {
    // Gestion du format de retour Supabase (parfois tableau, parfois objet)
    const user = Array.isArray(b.utilisateurs) ? b.utilisateurs[0] : b.utilisateurs;
    return {
      id: b.id,
      nom_public: b.nom_public,
      adresse: b.adresse,
      verifie: user?.verifie ?? false,
      categorie: boutiqueCategories.get(b.id) || "Service"
    };
  });
}