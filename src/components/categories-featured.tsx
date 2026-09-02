import Link from "next/link";
import {
  Zap, HardHat, Wrench, Wifi, Hammer, Settings, ShieldCheck, Car, ArrowRight
} from "lucide-react";

// Les 8 catégories principales pour une vue épurée et professionnelle
const CATEGORIES_PRINCIPALES = [
  { nom: "Électricité", icone: Zap, couleur: "bg-amber-500/10 text-amber-600" },
  { nom: "BTP", icone: HardHat, couleur: "bg-slate-500/10 text-slate-600" },
  { nom: "Plomberie", icone: Wrench, couleur: "bg-blue-500/10 text-blue-600" },
  { nom: "Réseaux & Télécom", icone: Wifi, couleur: "bg-purple-500/10 text-purple-600" },
  { nom: "Outillage", icone: Hammer, couleur: "bg-orange-500/10 text-orange-600" },
  { nom: "Électroménager", icone: Settings, couleur: "bg-cyan-500/10 text-cyan-600" },
  { nom: "Sûreté & sécurité", icone: ShieldCheck, couleur: "bg-red-500/10 text-red-600" },
  { nom: "Pièces & Accessoires auto", icone: Car, couleur: "bg-emerald-500/10 text-emerald-600" },
];

export function CategoriesFeatured() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-12">
      <div className="mb-8 flex items-end justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Explorez nos univers</h2>
          <p className="mt-2 text-muted-foreground">
            Retrouvez rapidement les familles de produits les plus demandées
          </p>
        </div>
        <Link 
          href="/recherche" 
          className="hidden items-center gap-1 text-sm font-semibold text-primary hover:underline md:flex"
        >
          Voir toutes les catégories <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-8">
        {CATEGORIES_PRINCIPALES.map((cat) => {
          const Icon = cat.icone;
          return (
            <Link
              key={cat.nom}
              href={`/recherche?categorie=${encodeURIComponent(cat.nom)}`}
              className="group flex flex-col items-center justify-center rounded-xl border border-border bg-card p-4 text-center transition-all hover:border-primary/50 hover:bg-primary/5 hover:shadow-md"
            >
              <div className={`mb-3 flex h-12 w-12 items-center justify-center rounded-full transition-all group-hover:scale-110 ${cat.couleur}`}>
                <Icon className="h-6 w-6" />
              </div>
              <span className="line-clamp-2 text-sm font-medium text-foreground group-hover:text-primary">
                {cat.nom}
              </span>
            </Link>
          );
        })}
      </div>
      
      {/* Bouton mobile pour voir tout */}
      <div className="mt-6 text-center md:hidden">
        <Link 
          href="/recherche" 
          className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
        >
          Voir toutes les catégories <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </section>
  );
}