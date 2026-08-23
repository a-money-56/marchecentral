import { NextResponse } from "next/server";
import { createSupabaseServer } from "@/lib/supabase/server";

/**
 * Suggestions de recherche (autocomplete).
 * Règles absolues respectées :
 * - RLS via createSupabaseServer → vendeurs vérifiés uniquement (§5.5/§7)
 * - jamais prix_fournisseur, jamais téléphone/email dans la réponse (§2/§4)
 */
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const terme = (searchParams.get("q") ?? "").trim();

  if (terme.length < 2) {
    return NextResponse.json({ produits: [], categories: [], boutiques: [] });
  }

  const supabase = await createSupabaseServer();
  const term = `%${terme}%`;

  // Suggestions produits (nom ou marque)
  const { data: annonces } = await supabase
    .from("annonces")
    .select("id, nom_produit, prix_vente, boutiques(nom_public)")
    .eq("disponible", true)
    .or(`nom_produit.ilike.${term},marque.ilike.${term}`)
    .limit(5);

  // Suggestions catégories
  const { data: rowsCategories } = await supabase
    .from("annonces")
    .select("categorie")
    .eq("disponible", true)
    .ilike("categorie", term);

  const categories = Array.from(
    new Set((rowsCategories ?? []).map((r) => r.categorie).filter(Boolean)),
  ).slice(0, 3);

  // Suggestions boutiques (vérifiées uniquement — règle §7)
  const { data: boutiques } = await supabase
    .from("boutiques")
    .select("id, nom_public, adresse, utilisateurs(verifie)")
    .eq("utilisateurs.verifie", true)
    .ilike("nom_public", term)
    .limit(3);

  const produits = (annonces ?? []).map((a) => {
    const boutique = Array.isArray(a.boutiques) ? a.boutiques[0] : a.boutiques;
    return {
      id: a.id,
      nom_produit: a.nom_produit,
      prix_vente: a.prix_vente,
      nom_public: boutique?.nom_public ?? null,
    };
  });

  const boutiquesSuggerees = (boutiques ?? [])
    .filter((b) => {
      const util = Array.isArray(b.utilisateurs)
        ? b.utilisateurs[0]
        : b.utilisateurs;
      return util?.verifie === true;
    })
    .map((b) => ({
      id: b.id,
      nom_public: b.nom_public,
      adresse: b.adresse,
    }));

  return NextResponse.json({
    produits,
    categories,
    boutiques: boutiquesSuggerees,
  });
}