"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { SearchBar } from "@/components/search-bar";
import { CATEGORIES } from "@/lib/categories";
import {
  Shirt,
  Cpu,
  Dumbbell,
  Sparkles,
  Gem,
  Home,
  ShoppingBag,
  Package,
  Baby,
  HeartPulse,
  Gift,
  PawPrint,
  Briefcase,
  Factory,
  HardHat,
  Building2,
  Armchair,
  Lightbulb,
  Wrench,
  Car,
  Zap,
  ShieldCheck,
  Truck,
  Activity,
  Cable,
  Wheat,
  Leaf,
  Settings,
  LayoutGrid,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

// Fonction intelligente pour attribuer une icône unique à chaque catégorie
function getCategoryIcon(categorie: string): LucideIcon {
  const cat = categorie.toLowerCase();

  if (cat.includes("vêtement") || cat.includes("chaussure") || cat.includes("sport")) return Shirt;
  if (cat.includes("électronique") || cat.includes("composant")) return Cpu;
  if (cat.includes("loisir") || cat.includes("plein air")) return Dumbbell;
  if (cat.includes("beauté") || cat.includes("hygiène")) return Sparkles;
  if (cat.includes("bijou") || cat.includes("montre") || cat.includes("lunette")) return Gem;
  if (cat.includes("maison") || cat.includes("jardin") || cat.includes("meuble")) return Home;
  if (cat.includes("sac") || cat.includes("bagage") || cat.includes("étui")) return ShoppingBag;
  if (cat.includes("emballage") || cat.includes("impression")) return Package;
  if (cat.includes("enfant") || cat.includes("jouet") || cat.includes("parent")) return Baby;
  if (cat.includes("médical") || cat.includes("santé")) return HeartPulse;
  if (cat.includes("cadeau") || cat.includes("artisanat")) return Gift;
  if (cat.includes("animal")) return PawPrint;
  if (cat.includes("bureau") || cat.includes("service")) return Briefcase;
  if (cat.includes("machine") || cat.includes("industriel")) return Factory;
  if (cat.includes("bâtiment") || cat.includes("construction") || cat.includes("immobilier")) return HardHat;
  if (cat.includes("lumière") || cat.includes("éclairage")) return Lightbulb;
  if (cat.includes("électroménager")) return Settings;
  if (cat.includes("auto") || cat.includes("véhicule") || cat.includes("pièce") || cat.includes("transport")) return Car;
  if (cat.includes("bricolage") || cat.includes("quincaillerie") || cat.includes("outil")) return Wrench;
  if (cat.includes("énergie") || cat.includes("électrique") || cat.includes("transmission")) return Zap;
  if (cat.includes("sûreté") || cat.includes("sécurité") || cat.includes("test")) return ShieldCheck;
  if (cat.includes("manutention")) return Truck;
  if (cat.includes("instrument")) return Activity;
  if (cat.includes("agriculture") || cat.includes("aliment") || cat.includes("boisson")) return Wheat;
  if (cat.includes("matière première")) return Leaf;
  
  // Icône par défaut élégante si aucun mot-clé ne correspond
  return LayoutGrid;
}

export function PublicHeader() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const categorieActive = searchParams.get("categorie");

  return (
    <header
      style={{ position: "sticky", top: 0, zIndex: 100 }}
      className="border-b border-zinc-800 bg-card shadow-md"
    >
      <div className="mx-auto max-w-7xl px-4 py-3 md:py-4">
        <div className="flex items-center justify-between gap-4 md:gap-6">
          {/* LOGO + NOM (Version épurée noir/blanc validée) */}
          <Link href="/" className="group flex shrink-0 items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg border-2 border-black bg-white shadow-sm transition-transform group-hover:scale-105 md:h-12 md:w-12">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 40 40"
                className="h-6 w-6 md:h-7 md:w-7"
              >
                <path
                  d="M6 28 L6 14 L12 22 L18 14 L18 28"
                  fill="none"
                  stroke="#000000"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M32 16 C32 13 29 11 26 11 C23 11 20 14 20 17 L20 23 C20 26 23 29 26 29 C29 29 32 26 32 24"
                  fill="none"
                  stroke="#000000"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <div className="flex items-center">
              <span className="text-xl font-black tracking-tight text-foreground md:text-2xl">
                marche
              </span>
              <span className="text-xl font-black tracking-tight text-primary md:text-2xl">
                central
              </span>
            </div>
          </Link>

          <div className="hidden flex-1 justify-center md:flex">
            <SearchBar />
          </div>

          <Link
            href="/profil"
            className="shrink-0 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground md:text-base"
          >
            Compte
          </Link>
        </div>

        <div className="mt-3 md:hidden">
          <SearchBar />
        </div>
      </div>

      {/* BANDEAU DE CATÉGORIES : Fond noir, 38 catégories, icônes dynamiques */}
      <nav className="border-t border-zinc-800 bg-black">
        <div className="mx-auto max-w-7xl px-4 py-2.5 md:py-3">
          <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1 md:gap-3 md:pb-0">
            
            {/* Bouton "Tout voir" */}
            <Link
              href="/recherche"
              className={`group relative flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-all duration-300 md:px-5 md:py-2.5 ${
                !categorieActive
                  ? "bg-white text-black shadow-lg shadow-white/10"
                  : "text-zinc-300 hover:bg-zinc-800 hover:text-white"
              }`}
            >
              <LayoutGrid className="h-4 w-4" />
              <span>Tout voir</span>
            </Link>

            {/* Boucle sur TOUTES les catégories du fichier categories.ts */}
            {CATEGORIES.map((cat) => {
              const Icon = getCategoryIcon(cat);
              const isActive = categorieActive === cat;

              return (
                <Link
                  key={cat}
                  href={`/recherche?categorie=${encodeURIComponent(cat)}`}
                  className={`group relative flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-all duration-300 md:px-5 md:py-2.5 ${
                    isActive
                      ? "border-white bg-white text-black shadow-lg shadow-white/10"
                      : "border-zinc-800 text-zinc-300 hover:border-zinc-600 hover:bg-zinc-900 hover:text-white"
                  }`}
                >
                  <Icon 
                    className={`h-4 w-4 transition-transform duration-300 ${
                      isActive ? "text-black" : "text-zinc-400 group-hover:text-primary group-hover:scale-110"
                    }`} 
                  />
                  <span>{cat}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </nav>
    </header>
  );
}