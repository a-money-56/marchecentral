"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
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
  searchSlug: string;
  bannerUrl: string;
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

export function CategoryShowcaseSection({ title, searchSlug, bannerUrl, annonces }: Props) {
  const [shuffled, setShuffled] = useState<Annonce[]>(annonces);

  // Mélange aléatoire pour que les produits affichés en premier changent à chaque chargement
  useEffect(() => {
    setShuffled(shuffleArray(annonces));
  }, [annonces]);

  if (shuffled.length === 0) return null;

  return (
    <section className="mb-12">
      {/* En-tête avec titre et flèche ">" */}
      <div className="flex items-end justify-between mb-4 px-1">
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900">{title}</h2>
        <Link
          href={`/recherche?q=${encodeURIComponent(searchSlug)}`}
          className="flex items-center justify-center h-10 w-10 rounded-full bg-slate-100 text-slate-600 hover:bg-primary hover:text-white transition-all shrink-0"
          aria-label={`Voir plus de ${title}`}
        >
          <ChevronRight className="h-6 w-6" />
        </Link>
      </div>

      {/* Bannière cliquable */}
      <Link href={`/recherche?q=${encodeURIComponent(searchSlug)}`} className="block mb-6 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow group">
        <div className="relative w-full h-32 sm:h-48 bg-slate-200">
          <Image 
            src={bannerUrl} 
            alt={title}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/50 to-transparent flex items-center px-6">
             <span className="text-white font-bold text-lg sm:text-2xl drop-shadow-md">{title}</span>
          </div>
        </div>
      </Link>

      {/* Scroll horizontal des produits */}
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