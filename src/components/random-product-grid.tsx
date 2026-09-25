"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnnonceCard } from "@/components/annonce-card";
import { ChevronRight } from "lucide-react";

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

type Props = {
  title: string;
  subtitle?: string;
  voirPlusLink?: string;
  annonces: Annonce[];
};

// Fonction de mélange aléatoire (Fisher-Yates)
function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export function RandomProductGrid({ title, subtitle, voirPlusLink, annonces }: Props) {
  const [shuffled, setShuffled] = useState<Annonce[]>(annonces);

  // Le mélange se fait côté client au chargement, garantissant un ordre différent à chaque F5
  // sans provoquer d'erreur d'hydratation Next.js
  useEffect(() => {
    setShuffled(shuffleArray(annonces));
  }, [annonces]);

  if (shuffled.length === 0) return null;

  return (
    <section className="mb-10">
      {/* En-tête de la section */}
      <div className="flex items-end justify-between mb-4 px-1">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">{title}</h2>
          {subtitle && <p className="text-sm text-slate-500 mt-1">{subtitle}</p>}
        </div>
        {voirPlusLink && (
          <Link href={voirPlusLink} className="flex items-center gap-1 text-sm font-semibold text-primary hover:text-primary/80 transition-colors">
            Voir Plus <ChevronRight className="h-4 w-4" />
          </Link>
        )}
      </div>

      {/* Grille verticale classique (Restaurée) */}
      <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
        {shuffled.map((a) => (
          <AnnonceCard key={a.id} annonce={a} />
        ))}
      </div>
    </section>
  );
}