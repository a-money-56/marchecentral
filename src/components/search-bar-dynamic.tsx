"use client";

import { useSearchParams } from "next/navigation";
import { Search, Zap, Hammer, Wrench, Car, Calendar, Users, Building, Plug, Droplet, Wifi, Paintbrush, Scissors, Truck } from "lucide-react";
import { useState, useEffect } from "react";

const TEXTES_DYNAMIQUES = [
  { texte: "Disjoncteur modulaire tétrapolaire", icône: Zap, couleur: "text-yellow-600" },
  { texte: "Câble électrique souple", icône: Plug, couleur: "text-orange-600" },
  { texte: "Électricien professionnel qualifié", icône: Users, couleur: "text-emerald-600" },
  { texte: "Maçon qualifié", icône: Hammer, couleur: "text-amber-700" },
  { texte: "Câbleur réseau certifié", icône: Wifi, couleur: "text-purple-600" },
  { texte: "Carreleur expérimenté", icône: Scissors, couleur: "text-cyan-600" },
  { texte: "Peintre en bâtiment", icône: Paintbrush, couleur: "text-pink-600" },
  { texte: "Plomberie sanitaire", icône: Droplet, couleur: "text-blue-600" },
  { texte: "Location de voiture avec chauffeur", icône: Car, couleur: "text-red-600" },
  { texte: "Matériel BTP et échafaudage", icône: Building, couleur: "text-orange-700" },
  { texte: "Outillage professionnel", icône: Wrench, couleur: "text-slate-600" },
  { texte: "Groupe électrogène", icône: Zap, couleur: "text-yellow-700" },
];

export function SearchBarDynamic() {
  const searchParams = useSearchParams();
  const [query, setQuery] = useState("");
  const [indexActuel, setIndexActuel] = useState(0);
  const [estEnPause, setEstEnPause] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  useEffect(() => {
    setQuery(searchParams.get("q") || "");
  }, [searchParams]);

  useEffect(() => {
    if (estEnPause || isFocused) return;
    const intervalle = setInterval(() => {
      setIsAnimating(true);
      setTimeout(() => {
        setIndexActuel((prev) => (prev + 1) % TEXTES_DYNAMIQUES.length);
        setIsAnimating(false);
      }, 300);
    }, 3000);
    return () => clearInterval(intervalle);
  }, [estEnPause, isFocused]);

  const itemActuel = TEXTES_DYNAMIQUES[indexActuel];
  const IconeActuel = itemActuel.icône;

  return (
    <form action="/recherche" method="GET" className="relative flex w-full items-center">
      {/* Zone dynamique : SANS limite de longueur (whitespace-nowrap, pas de max-w, pas de truncate) */}
      <div 
        className={`absolute left-2 sm:left-3 flex items-center gap-1.5 sm:gap-2 pointer-events-none z-10 transition-all duration-300 ease-out ${
          isFocused 
            ? "opacity-0 -translate-y-2 pointer-events-none" 
            : isAnimating 
              ? "opacity-0 -translate-y-2" 
              : "opacity-100 translate-y-0"
        }`}
      >
        <IconeActuel className={`h-4 w-4 sm:h-4 sm:w-4 ${itemActuel.couleur} shrink-0`} />
        <span className={`text-sm font-bold ${itemActuel.couleur} whitespace-nowrap`}>
          {itemActuel.texte}
        </span>
      </div>

      <input
        name="q"
        type="search"
        placeholder={isFocused ? "Rechercher..." : ""}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        // Padding gauche suffisant pour laisser passer le texte, mais l'input reste utilisable
        className={`h-10 w-full rounded-l-lg border border-r-0 border-input bg-background text-[16px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 touch-manipulation transition-all duration-300 ${
          isFocused ? "pl-4" : "pl-32 sm:pl-40"
        }`}
      />
      
      <button 
        type="submit" 
        className="flex h-10 w-10 sm:w-12 shrink-0 items-center justify-center rounded-r-lg bg-primary text-primary-foreground hover:bg-primary/90 active:scale-95 transition-all touch-manipulation" 
        aria-label="Rechercher"
      >
        <Search className="h-4 w-4" />
      </button>
    </form>
  );
}