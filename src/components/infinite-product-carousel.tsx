"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnnonceCard } from "@/components/annonce-card";
import { ChevronLeft, ChevronRight } from "lucide-react";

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

export function InfiniteProductCarousel({ title, subtitle, voirPlusLink, annonces }: Props) {
  const [extendedList, setExtendedList] = useState<Annonce[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(true);
  const originalLengthRef = useRef(0);

  useEffect(() => {
    if (annonces.length === 0) return;
    
    // 1. Mélanger aléatoirement les produits originaux
    const shuffled = shuffleArray(annonces);
    originalLengthRef.current = shuffled.length;

    // 2. Tripler la liste pour créer l'illusion d'infini [A, B, C] -> [A,B,C | A,B,C | A,B,C]
    const tripled = [...shuffled, ...shuffled, ...shuffled];
    setExtendedList(tripled);

    // 3. Commencer au début du deuxième set (index = longueur originale)
    setCurrentIndex(shuffled.length);
    setIsTransitioning(false); // Désactiver l'animation pour le placement initial
    setTimeout(() => setIsTransitioning(true), 50);
  }, [annonces]);

  const next = () => {
    if (extendedList.length === 0) return;
    const len = originalLengthRef.current;
    // Sur mobile on voit 2 items, sur PC 4. On avance de 1 pour un effet fluide.
    setCurrentIndex((prev) => prev + 1);
  };

  const prev = () => {
    if (extendedList.length === 0) return;
    setCurrentIndex((prev) => prev - 1);
  };

  // Gérer la boucle infinie (saut invisible)
  useEffect(() => {
    if (extendedList.length === 0) return;
    const len = originalLengthRef.current;
    const slidesPerView = 4; // Valeur max (PC)

    if (currentIndex >= len * 2 - slidesPerView) {
      // On est à la fin du 3ème set, on saute au début du 2ème set (invisible)
      setIsTransitioning(false);
      setCurrentIndex(len);
      setTimeout(() => setIsTransitioning(true), 50);
    } else if (currentIndex < len) {
      // On est au début du 1er set, on saute à la fin du 2ème set (invisible)
      setIsTransitioning(false);
      setCurrentIndex(len * 2 - slidesPerView);
      setTimeout(() => setIsTransitioning(true), 50);
    }
  }, [currentIndex, extendedList.length]);

  if (extendedList.length === 0) return null;

  return (
    <section className="mb-10 relative group">
      {/* En-tête */}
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

      {/* Zone de défilement (Viewport fixe) */}
      <div className="overflow-hidden w-full">
        <div
          ref={(el) => {
            if (el) {
              // Calcul dynamique de la translation
              // Sur mobile (w-1/2), on translate de 50% par index. Sur PC (w-1/4), 25%.
              // On utilise CSS transform pour la performance.
              const isMobile = window.innerWidth < 640;
              const slideWidth = isMobile ? 50 : 25;
              el.style.transform = `translateX(-${currentIndex * slideWidth}%)`;
              el.style.transition = isTransitioning ? "transform 0.5s ease-out" : "none";
            }
          }}
          className="flex will-change-transform"
        >
          {extendedList.map((a, index) => (
            // w-1/2 sur mobile (2 produits), w-1/4 sur PC (4 produits)
            <div key={`${a.id}-${index}`} className="shrink-0 w-1/2 sm:w-1/4 px-1.5 sm:px-2">
              <AnnonceCard annonce={a} />
            </div>
          ))}
        </div>
      </div>

      {/* Boutons de navigation (Apparaissent au survol sur PC, toujours visibles ou tactiles sur mobile) */}
      <button
        onClick={prev}
        className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-2 sm:-translate-x-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-lg border border-slate-200 text-slate-700 hover:bg-primary hover:text-white hover:border-primary transition-all opacity-0 group-hover:opacity-100 focus:opacity-100 sm:opacity-100"
        aria-label="Précédent"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>
      <button
        onClick={next}
        className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-2 sm:translate-x-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-lg border border-slate-200 text-slate-700 hover:bg-primary hover:text-white hover:border-primary transition-all opacity-0 group-hover:opacity-100 focus:opacity-100 sm:opacity-100"
        aria-label="Suivant"
      >
        <ChevronRight className="h-5 w-5" />
      </button>
    </section>
  );
}