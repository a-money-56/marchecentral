import { notFound } from "next/navigation"; // <-- CHANGEMENT ICI
import { createSupabaseServer } from "@/lib/supabase/server";
import { ChatNegociation } from "./chat";

type Props = {
  params: Promise<{ annonceId: string }>;
  searchParams: Promise<{ q?: string }>;
};

export default async function NegocierPage({ params, searchParams }: Props) {
  const { annonceId } = await params;
  const { q } = await searchParams;

  const supabase = await createSupabaseServer();
  const { data: annonce } = await supabase
    .from("annonces")
    .select("id, nom_produit, prix_vente, boutiques(nom_public)")
    .eq("id", annonceId)
    .single();

  // Utilisation de notFound() au lieu de redirect("/") pour préserver l'historique du navigateur
  if (!annonce) {
    notFound();
  }

  return (
    <ChatNegociation
      key={annonce.id}
      annonceId={annonce.id}
      nomProduit={annonce.nom_produit}
      prixVente={annonce.prix_vente}
      nomBoutique={(annonce.boutiques as any)?.nom_public ?? "Vendeur"}
      termeRecherche={q ?? annonce.nom_produit}
    />
  );
}