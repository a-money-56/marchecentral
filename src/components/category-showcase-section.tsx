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
  searchSlug: string | string[];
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
      const scrollAmount = 600;
      scrollContainerRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth',
      });
    }
  };

  if (shuffled.length === 0) return null;

  // On utilise le premier slug pour une recherche propre
  const primarySearchSlug = Array.isArray(searchSlug) ? searchSlug[0] : searchSlug;
  const searchUrl = `/recherche?q=${encodeURIComponent(primarySearchSlug)}`;

  return (
    <section className="mb-12">
      {/* En-tête avec titre (sur 1 ligne) et flèche ">" */}
      <div className="flex items-center justify-between mb-4 px-1 gap-2">
        <h2 className="text-base sm:text-xl md:text-2xl font-bold text-slate-900 whitespace-nowrap truncate">
          {title}
        </h2>
        <Link
          href={searchUrl}
          className="flex items-center justify-center h-9 w-9 sm:h-10 sm:w-10 rounded-full bg-slate-100 text-slate-600 hover:bg-primary hover:text-white transition-all shrink-0 z-20 relative"
          aria-label={`Voir plus de ${title}`}
        >
          <ChevronRight className="h-5 w-5 sm:h-6 sm:w-6" />
        </Link>
      </div>

      {/* Bannière cliquable SANS bords arrondis */}
      <Link 
        href={searchUrl} 
        className="block mb-6 rounded-none overflow-hidden shadow-sm hover:shadow-md transition-shadow group relative z-10"
      >
        <div className="relative w-full h-32 sm:h-48 bg-slate-200">
          <Image 
            src={bannerUrl} 
            alt={title}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-transparent flex items-center px-4 sm:px-6">
             <span className="text-white font-bold text-sm sm:text-lg md:text-2xl drop-shadow-md whitespace-nowrap truncate">
               {title}
             </span>
          </div>
        </div>
      </Link>

      {/* Conteneur de scroll avec boutons sur PC */}
      <div className="relative group/scroll">
        {/* Bouton Gauche (PC uniquement) */}
        <button 
          type="button"
          onClick={() => scroll('left')}
          className="absolute left-0 top-1/2 -translate-y-1/2 z-20 hidden md:flex h-10 w-10 items-center justify-center rounded-full bg-white/90 shadow-lg border border-slate-200 text-slate-700 hover:bg-primary hover:text-white hover:border-primary transition-all opacity-0 group-hover/scroll:opacity-100 cursor-pointer"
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
          type="button"
          onClick={() => scroll('right')}
          className="absolute right-0 top-1/2 -translate-y-1/2 z-20 hidden md:flex h-10 w-10 items-center justify-center rounded-full bg-white/90 shadow-lg border border-slate-200 text-slate-700 hover:bg-primary hover:text-white hover:border-primary transition-all opacity-0 group-hover/scroll:opacity-100 cursor-pointer"
          aria-label="Défiler vers la droite"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>
    </section>
  );
}