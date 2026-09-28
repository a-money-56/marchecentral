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

function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export function HorizontalProductScroll({ title, subtitle, voirPlusLink, annonces }: Props) {
  const [shuffled, setShuffled] = useState<Annonce[]>(annonces);

  useEffect(() => {
    setShuffled(shuffleArray(annonces));
  }, [annonces]);

  if (shuffled.length === 0) return null;

  return (
    <section className="mb-10">
      <div className="flex items-end justify-between mb-4 px-1">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">{title}</h2>
          {subtitle && <p className="text-sm text-slate-500 mt-1">{subtitle}</p>}
        </div>
        {voirPlusLink && (
          <Link 
            href={voirPlusLink} 
            className="flex items-center justify-center h-10 w-10 rounded-full bg-slate-100 text-slate-600 hover:bg-primary hover:text-white transition-all shrink-0"
            aria-label="Voir plus de produits"
          >
            <ChevronRight className="h-6 w-6" />
          </Link>
        )}
      </div>

      <div
        className="flex overflow-x-auto gap-3 sm:gap-4 pb-4 px-4 sm:px-0"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        <style jsx>{`
          div::-webkit-scrollbar { display: none; }
        `}</style>

        {shuffled.map((a) => (
          <div key={a.id} className="shrink-0 w-[160px] sm:w-[240px] md:w-[280px]">
            <AnnonceCard annonce={a} />
          </div>
        ))}
      </div>
    </section>
  );
}