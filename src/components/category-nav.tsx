"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CATEGORIES } from "@/lib/categories";
import {
  Shirt, Cpu, Dumbbell, Sparkles, Gem, Home, ShoppingBag, Package,
  Baby, HeartPulse, Gift, PawPrint, Briefcase, Factory, HardHat,
  Building2, Armchair, Lightbulb, Wrench, Car, Zap, ShieldCheck,
  Truck, Activity, Cable, Wheat, Leaf, Settings, LayoutGrid,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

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
  return LayoutGrid;
}

export function CategoryNav() {
  const searchParams = useSearchParams();
  const categorieActive = searchParams.get("categorie");

  return (
    <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1 md:gap-3 md:pb-0">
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
  );
}