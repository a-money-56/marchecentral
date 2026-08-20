"use client";

import Link from "next/link";
import { useRef } from "react";
import type { ItemDecouverte } from "@/modules/catalogue/decouverte-vendeurs";

export function VendeursCarousel({ items }: { items: ItemDecouverte[] }) {
  const trackRef = useRef<HTMLDivElement>(null);

  function defiler(dir: 1 | -1) {
    trackRef.current?.scrollBy({ left: dir * 240, behavior: "smooth" });
  }

  return (
    <div className="relative">
      {/* Flèche gauche (desktop uniquement — le swipe tactile est natif) */}
      <button
        type="button"
        aria-label="Faire défiler vers la gauche"
        onClick={() => defiler(-1)}
        className="absolute -left-3 top-1/2 z-10 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-card shadow-md hover:bg-accent md:flex"
      >
        ←
      </button>

      {/* Piste de défilement horizontal */}
      <div
        ref={trackRef}
        className="flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-2"
      >
        {items.map((item) => (
          <Link
            key={item.id}
            href={`/negocier/${item.id}`}
            className="w-52 shrink-0 snap-start rounded-lg bg-card p-3 shadow-sm transition-shadow hover:shadow-md"
          >
            <div className="aspect-square w-full overflow-hidden rounded-md bg-muted">
              {item.photo_url ? (
                <img
                  src={item.photo_url}
                  alt={item.nom_produit}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center p-2 text-center text-xs text-muted-foreground">
                  {item.nom_produit}
                </div>
              )}
            </div>
            <p className="mt-2 line-clamp-2 min-h-10 text-sm font-medium">
              {item.nom_produit}
            </p>
            <p className="mt-1 text-sm font-bold text-primary">
              {item.prix_vente.toLocaleString("fr-FR")} FCFA
            </p>
            <p className="mt-1 truncate text-xs text-muted-foreground">
              {item.nom_public ?? "Boutique partenaire"}
            </p>
          </Link>
        ))}
      </div>

      {/* Flèche droite (desktop uniquement) */}
      <button
        type="button"
        aria-label="Faire défiler vers la droite"
        onClick={() => defiler(1)}
        className="absolute -right-3 top-1/2 z-10 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-card shadow-md hover:bg-accent md:flex"
      >
        →
      </button>
    </div>
  );
}