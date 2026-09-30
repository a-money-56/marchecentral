"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { AnnonceCard } from "@/components/annonce-card";
import { ChevronRight, ChevronLeft } from "lucide-react";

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
  searchSlug: string | string[]; // Accepte maintenant une chaîne ou un tableau de catégories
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
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setShuffled(shuffleArray(annonces));
  }, [annonces]);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollContainerRef.current) {
      const scrollAmount = 600; // Distance de défilement
      scrollContainerRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth',
      });
    }
  };

  if (shuffled.length === 0) return null;

  // Construire le lien de recherche (gère le tableau ou la chaîne)
  const searchQuery = Array.isArray(searchSlug) ? searchSlug.join(' ') : searchSlug;

  return (
    <section className="mb-12">
      {/* En-tête avec titre et flèche ">" */}
      <div className="flex items-end justify-between mb-4 px-1">
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900">{title}</h2>
        <Link
          href={`/recherche?q=${encodeURIComponent(searchQuery)}`}
          className="flex items-center justify-center h-10 w-10 rounded-full bg-slate-100 text-slate-600 hover:bg-primary hover:text-white transition-all shrink-0"
          aria-label={`Voir plus de ${title}`}
        >
          <ChevronRight className="h-6 w-6" />
        </Link>
      </div>

      {/* Bannière cliquable SANS bords arrondis (rounded-none) */}
      <Link href={`/recherche?q=${encodeURIComponent(searchQuery)}`} className="block mb-6 rounded-none overflow-hidden shadow-sm hover:shadow-md transition-shadow group">
        <div className="relative w-full h-32 sm:h-48 bg-slate-200">
          <Image 
            src={bannerUrl} 
            alt={title}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-transparent flex items-center px-6">
             <span className="text-white font-bold text-lg sm:text-2xl drop-shadow-md">{title}</span>
          </9div>
        </div>
      </Link>

      {/* Conteneur de scroll avec boutons sur PC */}
      <div className="relative group/scroll">
        {/* Bouton Gauche (PC uniquement) */}
        <button 
          onClick={() => scroll('left')}
          className="absolute left-0 top-1/2 -translate-y-1/2 z-10 hidden md:flex h-10 w-10 items-center justify-center rounded-full bg-white/90 shadow-lg border border-slate-200 text-slate-700 hover:bg-primary hover:text-white hover:border-primary transition-all opacity-0 group-hover/scroll:opacity-100"
          aria-label="Défiler vers la gauche"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        {/* Zone de défilement */}
        <div
          ref={scrollContainerRef}
          className="flex overflow-x-auto gap-3 sm:gap-4 pb-4 px-4 sm:px-0 scroll-smooth"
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

        {/* Bouton Droit (PC uniquement) */}
        <button 
          onClick={() => scroll('right')}
          className="absolute right-0 top-1/2 -translate-y-1/2 z-10 hidden md:flex h-10 w-10 items-center justify-center rounded-full bg-white/90 shadow-lg border border-slate-200 text-slate-700 hover:bg-primary hover:text-white hover:border-primary transition-all opacity-0 group-hover/scroll:opacity-100"
          aria-label="Défiler vers la droite"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>
    </section>
  );
}