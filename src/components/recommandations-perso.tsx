"use client";

import { useEffect, useState } from "react";
import { AnnonceCard } from "@/components/annonce-card";

type Annonce = {
  id: string;
  nom_produit: string;
  marque: string | null;
  photo_url: string | null;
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

      fetch(
        `/api/recommandations?cats=${encodeURIComponent(cats.join(","))}&limit=8`,
      )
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

  if (!annonces) return null;

  return (
    <section className="mb-12">
      <div className="mb-6">
        <h2 className="text-2xl font-bold">Recommandés pour vous</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Basé sur vos consultations récentes
        </p>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
        {annonces.map((a) => (
          <AnnonceCard key={a.id} annonce={a} />
        ))}
      </div>
    </section>
  );
}