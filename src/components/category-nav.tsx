"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CATEGORIES, getCategoryName } from "@/lib/categories";
import { useLanguage } from "@/context/language-context";
import {
  Shirt, Cpu, Dumbbell, Sparkles, Gem, Home, ShoppingBag, Package,
  Baby, HeartPulse, Gift, PawPrint, Briefcase, Factory, HardHat,
  Building, Armchair, Lightbulb, WashingMachine, Wrench, Car, Hammer,
  Sun, Plug, Shield, Truck, Settings, Zap, Microchip, Bus, Apple,
  Box, Cog, Headset,
} from "lucide-react";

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

  return (
    <div className="no-scrollbar flex items-center gap-1 overflow-x-auto pb-1 md:gap-2 md:pb-0">
      {CATEGORIES.map((cat, index) => {
        const Icon = ICONS[index % ICONS.length];
        const isActive = activeCategory === cat;
        const displayName = getCategoryName(cat, lang);

        return (
          <Link
            key={cat}
            href={`/recherche?categorie=${encodeURIComponent(cat)}`}
            className={`flex shrink-0 items-center gap-1.5 px-2 py-1.5 text-xs sm:text-sm font-medium transition-all touch-manipulation whitespace-nowrap ${
              isActive
                ? "text-emerald-700 font-bold border-b-2 border-emerald-600"
                : "text-slate-700 hover:text-emerald-700"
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