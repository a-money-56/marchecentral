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
    <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1 md:gap-3 md:pb-0">
      {CATEGORIES.map((cat, index) => {
        const Icon = ICONS[index % ICONS.length];
        const isActive = activeCategory === cat;
        const displayName = getCategoryName(cat, lang);

        return (
          <Link
            key={cat}
            href={`/recherche?categorie=${encodeURIComponent(cat)}`}
            className={`flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-all touch-manipulation ${
              isActive
                ? "border-primary bg-primary/10 text-primary"
                : "border-zinc-700 bg-zinc-900 text-zinc-400 hover:border-zinc-600 hover:bg-zinc-800 hover:text-zinc-200"
            }`}
          >
            <Icon className="h-4 w-4" />
            {displayName}
          </Link>
        );
      })}
    </div>
  );
}