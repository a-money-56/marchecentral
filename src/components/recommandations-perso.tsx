"use client";

import { useEffect, useState } from "react";
import { HorizontalProductScroll } from "@/components/horizontal-product-scroll";

type Annonce = {
  id: string;
  nom_produit: string;
  marque: string | null;
  photo_url: string | null;
  photos?: string[] | string | null;
  categorie: string;
  prix_vente: number;
  boutiques: { nom_public: string | null; adresse: string | null }[] | { nom_public: string | null; adresse: string | null } | null;
};

export function RecommandationsPerso() {
  const [annonces, setAnnonces] = useState<Annonce[] | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("mc_categories_vues");
      if (!raw) return;
      const entries = JSON.parse(raw) as { cat: string; t: number }[];
      const cats = [...new Set(entries.map((e) => e.cat))].slice(0, 3);
      if (cats.length === 0) return;

      fetch(`/api/recommandations?cats=${encodeURIComponent(cats.join(","))}&limit=12`)
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (d && Array.isArray(d.annonces) && d.annonces.length > 0) {
            setAnnonces(d.annonces);
          }
        });
    } catch {
      // ignore
    }
  }, []);

  if (!annonces || annonces.length === 0) return null;

  return (
    <HorizontalProductScroll 
      title="Recommandés pour vous" 
      subtitle="Basé sur vos consultations récentes"
      voirPlusLink="/recherche"
      annonces={annonces}
    />
  );
}