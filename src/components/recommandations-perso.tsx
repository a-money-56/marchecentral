"use client";

import { useEffect, useState } from "react";
import { RandomProductGrid } from "@/components/random-product-grid";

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

function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export function RecommandationsPerso() {
  const [annonces, setAnnonces] = useState<Annonce[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("mc_categories_vues");
      if (!raw) return;
      const entries = JSON.parse(raw) as { cat: string; t: number }[];
      const cats = [...new Set(entries.map((e) => e.cat))].slice(0, 3);
      if (cats.length === 0) return;

      // Cache-busting pour forcer un nouvel appel à chaque montage
      fetch(`/api/recommandations?cats=${encodeURIComponent(cats.join(","))}&limit=12&t=${Date.now()}`, { cache: 'no-store' })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (d && Array.isArray(d.annonces) && d.annonces.length > 0) {
            // Mélange côté client après réception fraîche
            setAnnonces(shuffleArray(d.annonces));
          }
        });
    } catch {
      // ignore
    }
  }, []);

  if (annonces.length === 0) return null;

  return (
    <RandomProductGrid 
      title="Recommandés pour vous" 
      subtitle="Basé sur vos consultations récentes"
      voirPlusLink="/recherche"
      annonces={annonces}
    />
  );
}