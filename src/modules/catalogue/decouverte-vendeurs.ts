import { createSupabaseServer } from "@/lib/supabase/server";

export type ItemDecouverte = {
  id: string;
  nom_produit: string;
  photo_url: string | null;
  prix_vente: number;
  nom_public: string | null;
};

/**
 * Découverte des vendeurs : 1 produit par boutique vérifiée (annonce la plus récente).
 * - Le filtrage "vendeurs vérifiés" est garanti par les politiques RLS
 *   (même client Supabase que la page d'accueil publique).
 * - RÈGLE ABSOLUE : seul prix_vente et le nom_public de la boutique sont exposés.
 *   Jamais prix_fournisseur, jamais téléphone/email.
 */
export async function getDecouverteVendeurs(): Promise<ItemDecouverte[]> {
  const supabase = await createSupabaseServer();

  const { data: annonces } = await supabase
    .from("annonces")
    .select(
      "id, nom_produit, photo_url, prix_vente, boutique_id, boutiques(nom_public)",
    )
    .eq("disponible", true)
    .order("created_at", { ascending: false })
    .limit(100);

  if (!annonces) return [];

  // Un seul produit par boutique : la première rencontrée (la plus récente)
  const parBoutique = new Map<string, ItemDecouverte>();

  for (const a of annonces) {
    if (!a.boutique_id || parBoutique.has(a.boutique_id)) continue;

    const boutique = Array.isArray(a.boutiques) ? a.boutiques[0] : a.boutiques;

    parBoutique.set(a.boutique_id, {
      id: a.id,
      nom_produit: a.nom_produit,
      photo_url: a.photo_url,
      prix_vente: a.prix_vente,
      nom_public: boutique?.nom_public ?? null,
    });
  }

  return Array.from(parBoutique.values());
}