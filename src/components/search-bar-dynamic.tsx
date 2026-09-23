"use client";

import { useSearchParams } from "next/navigation";
import { Search, Zap, Hammer, Wrench, Car, Users, Building, Plug, Droplet, Wifi, Paintbrush, Scissors, Monitor } from "lucide-react";
import { useState, useEffect } from "react";

const TEXTES_DYNAMIQUES = [
  { texte: "Disjoncteur modulaire tétrapolaire", icône: Zap },
  { texte: "Câble électrique souple", icône: Plug },
  { texte: "Électricien professionnel qualifié", icône: Users },
  { texte: "Maçon qualifié", icône: Hammer },
  { texte: "Câbleur réseau certifié", icône: Wifi },
  { texte: "Carreleur expérimenté", icône: Scissors },
  { texte: "Peintre en bâtiment", icône: Paintbrush },
  { texte: "Plomberie sanitaire", icône: Droplet },
  { texte: "Location de voiture avec chauffeur", icône: Car },
  { texte: "Matériel BTP et échafaudage", icône: Building },
  { texte: "Outillage professionnel", icône: Wrench },
  { texte: "Groupe électrogène", icône: Zap },
  { texte: "Ordinateur portable professionnel", icône: Monitor },
];

export function SearchBarDynamic() {
  const searchParams = useSearchParams();
  const [query, setQuery] = useState("");
  const [indexActuel, setIndexActuel] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  useEffect(() => {
    setQuery(searchParams.get("q") || "");
  }, [searchParams]);

  useEffect(() => {
    if (isFocused) return;
    const intervalle = setInterval(() => {
      setIsAnimating(true);
      setTimeout(() => {
        setIndexActuel((prev) => (prev + 1) % TEXTES_DYNAMIQUES.length);
        setIsAnimating(false);
      }, 300);
    }, 3000);
    return () => clearInterval(intervalle);
  }, [isFocused]);

  const itemActuel = TEXTES_DYNAMIQUES[indexActuel];
  const IconeActuel = itemActuel.icône;

  return (
    <form action="/recherche" method="GET" className="relative flex w-full items-center">
      {/* Zone dynamique */}
      <div
        className={`absolute left-3 sm:left-4 flex items-center gap-1.5 pointer-events-none z-10 transition-all duration-300 ease-out ${
          isFocused
            ? "opacity-0 -translate-y-2 pointer-events-none"
            : isAnimating
              ? "opacity-0 -translate-y-2"
              : "opacity-100 translate-y-0"
        }`}
      >
        <IconeActuel className="h-3.5 w-3.5 text-white/70 shrink-0" />
        <span className="text-xs sm:text-sm font-normal text-white/70 whitespace-nowrap">
          {itemActuel.texte}
        </span>
      </div>

      {/* Input OVALE - HAUTEUR RÉDUITE */}
      <input
        name="q"
        type="search"
        placeholder={isFocused ? "Rechercher..." : ""}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        className={`h-9 w-full rounded-full border-2 border-white/30 bg-white text-sm sm:text-[15px] text-slate-900 placeholder-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 focus:border-white touch-manipulation transition-all duration-300 ${
          isFocused ? "pl-3" : "pl-24 sm:pl-32 pr-12"
        }`}
      />

      {/* Bouton recherche - TAILLE RÉDUITE */}
      <button
        type="submit"
        className="absolute right-1 top-1/2 -translate-y-1/2 flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center rounded-full bg-red-600 text-white hover:bg-red-700 active:scale-95 transition-all touch-manipulation"
        aria-label="Rechercher"
      >
        <Search className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
      </button>
    </form>
  );
}