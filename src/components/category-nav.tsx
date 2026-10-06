"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CATEGORIES, getCategoryName } from "@/lib/categories";
import { useLanguage } from "@/context/language-context";
import {
  Menu, X,
  Shirt, Cpu, Dumbbell, Sparkles, Gem, Home, ShoppingBag, Package,
  Baby, HeartPulse, Gift, PawPrint, Briefcase, Factory, HardHat,
  Building, Armchair, Lightbulb, WashingMachine, Wrench, Car, Hammer,
  Sun, Plug, Shield, Truck, Settings, Zap, Microchip, Bus, Apple,
  Box, Cog, Headset,
} from "lucide-react";
import { useState, useEffect, useRef } from "react";

const ICONS = [
  Shirt, Cpu, Dumbbell, Sparkles, Gem, Home, ShoppingBag, Package,
  Baby, HeartPulse, Gift, PawPrint, Briefcase, Factory, HardHat,
  Building, Armchair, Lightbulb, WashingMachine, Wrench, Car, Hammer,
  Sun, Plug, Shield, Truck, Settings, Zap, Microchip, Bus, Apple,
  Box, Cog, Headset,
];

export function CategoryNav() {
  const searchParams = useSearchParams();
  const activeCategory = searchParams.get("categorie");
  const { lang } = useLanguage();
  
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Fermer le menu si on clique à l'extérieur
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="no-scrollbar flex items-center gap-1 overflow-x-auto pb-1 md:gap-2 md:pb-0">
      
      {/* --- NOUVEAU : Menu Hamburger des Catégories (Placé en premier, avant Vêtements & Accessoires) --- */}
      <div className="relative shrink-0" ref={menuRef}>
        <button
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          className={`flex shrink-0 items-center gap-1.5 px-2 py-1.5 text-xs sm:text-sm font-medium transition-all touch-manipulation whitespace-nowrap rounded-md ${
            isMenuOpen 
              ? "bg-emerald-100 text-emerald-700" 
              : "text-slate-700 hover:bg-slate-100 hover:text-emerald-700"
          }`}
          aria-label="Toutes les catégories"
        >
          {isMenuOpen ? <X className="h-3.5 w-3.5 sm:h-4 sm:w-4" /> : <Menu className="h-3.5 w-3.5 sm:h-4 sm:w-4" />}
          <span className="hidden sm:inline">Toutes les catégories</span>
        </button>

        {/* Dropdown des catégories */}
        {isMenuOpen && (
          <div className="absolute top-full left-0 mt-2 w-64 sm:w-72 bg-white border border-slate-200 rounded-lg shadow-xl z-50 max-h-80 overflow-y-auto p-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
              {CATEGORIES.map((cat, index) => {
                const Icon = ICONS[index % ICONS.length];
                const isActive = activeCategory === cat;
                const displayName = getCategoryName(cat, lang);

                return (
                  <Link
                    key={cat}
                    href={`/recherche?categorie=${encodeURIComponent(cat)}`}
                    onClick={() => setIsMenuOpen(false)} // Ferme le menu au clic
                    className={`flex items-center gap-2 px-3 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors ${
                      isActive
                        ? "bg-emerald-50 text-emerald-700 font-bold"
                        : "text-slate-700 hover:bg-slate-50 hover:text-emerald-700"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
                    <span className="truncate">{displayName}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </div>
      {/* --- FIN DU MENU HAMBURGER --- */}

      {/* Liste horizontale des catégories (inchangée, commence maintenant par Vêtements & Accessoires) */}
      {CATEGORIES.map((cat, index) => {
        const Icon = ICONS[index % ICONS.length];
        const isActive = activeCategory === cat;
        const displayName = getCategoryName(cat, lang);

        return (
          <Link
            key={cat}
            href={`/recherche?categorie=${encodeURIComponent(cat)}`}
            className={`flex shrink-0 items-center gap-1.5 px-2 py-1.5 text-xs sm:text-sm font-medium transition-all touch-manipulation whitespace-nowrap rounded-md ${
              isActive
                ? "text-emerald-700 font-bold border-b-2 border-emerald-600"
                : "text-slate-700 hover:text-emerald-700 hover:bg-slate-50"
            }`}
          >
            <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            {displayName}
          </Link>
        );
      })}
    </div>
  );
}