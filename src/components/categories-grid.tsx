import Link from "next/link";
import { CATEGORIES } from "@/lib/categories";
import {
  Shirt, Cpu, Dumbbell, Sparkles, Gem, Home, ShoppingBag, Package,
  Baby, HeartPulse, Gift, PawPrint, Briefcase, Factory, HardHat,
  Building2, Armchair, Lightbulb, Wrench, Car, Zap, ShieldCheck,
  Truck, Activity, Cable, Wheat, Leaf, Settings, LayoutGrid,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

// Réutilisation de la fonction intelligente d'icônes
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

export function CategoriesGrid() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-12">
      <div className="mb-8 text-center">
        <h2 className="text-2xl font-bold text-foreground">Explorez nos univers</h2>
        <p className="mt-2 text-muted-foreground">
          Des milliers de produits répartis dans {CATEGORIES.length} catégories professionnelles
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-7">
        {CATEGORIES.map((cat) => {
          const Icon = getCategoryIcon(cat);
          return (
            <Link
              key={cat}
              href={`/recherche?categorie=${encodeURIComponent(cat)}`}
              className="group flex flex-col items-center justify-center rounded-xl border border-border bg-card p-4 text-center transition-all hover:border-primary/50 hover:bg-primary/5 hover:shadow-md"
            >
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-muted text-muted-foreground transition-all group-hover:bg-primary group-hover:text-primary-foreground">
                <Icon className="h-6 w-6" />
              </div>
              <span className="line-clamp-2 text-sm font-medium text-foreground group-hover:text-primary">
                {cat}
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}