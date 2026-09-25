"use client";

import { useEffect, useState } from "react";
import { HorizontalProductScroll } from "@/components/horizontal-product-scroll";
import { useLanguage } from "@/context/language-context";

type BoutiqueInfo = { nom_public: string | null; adresse: string | null };

type Annonce = {
  id: string;
  nom_produit: string;
  marque: string | null;
  photo_url: string | null;
  photos?: string[] | string | null;
  categorie: string;
  prix_vente: number;
  boutiques: BoutiqueInfo[] | BoutiqueInfo | null;
};

export function RecommandationsPerso() {
  const { t, lang } = useLanguage();
  const [annonces, setAnnonces] = useState<Annonce[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("mc_categories_vues");
      if (!raw) return;
      const entries = JSON.parse(raw) as { cat: string; t: number }[];
      const cats = [...new Set(entries.map((e) => e.cat))].slice(0, 3);
      if (cats.length === 0) return;

      fetch(`/api/recommandations?cats=${encodeURIComponent(cats.join(","))}&limit=12&t=${Date.now()}`, { cache: 'no-store' })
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

  if (annonces.length === 0) return null;

  // Titres traduits dynamiquement selon la langue
  const title = lang === 'fr' ? "Recommandés pour vous" : "Recommended for you";
  const subtitle = lang === 'fr' ? "Basé sur vos consultations récentes" : "Based on your recent views";

  return (
    <HorizontalProductScroll 
      title={title}
      subtitle={subtitle}
      voirPlusLink="/recherche"
      annonces={annonces}
    />
  );
}