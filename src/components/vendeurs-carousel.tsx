"use client";

import Link from "next/link";
import Image from "next/image";
import type { ItemDecouverte } from "@/modules/catalogue/decouverte-vendeurs";

export function VendeursCarousel({ items }: { items: ItemDecouverte[] }) {
  // On triple les éléments pour créer un défilement infini fluide et sans coupure visuelle
  const duplicatedItems = [...items, ...items, ...items];

  return (
    <div className="relative w-full overflow-hidden py-4">
      {/* Effet de fondu sur les bords (gauche et droite) pour un rendu haut de gamme */}
      <div className="pointer-events-none absolute left-0 top-0 z-10 h-full w-16 bg-gradient-to-r from-background to-transparent md:w-24" />
      <div className="pointer-events-none absolute right-0 top-0 z-10 h-full w-16 bg-gradient-to-l from-background to-transparent md:w-24" />

      {/* Piste de défilement infini automatique (s'arrête au survol) */}
      <div 
        className="flex animate-marquee hover:[animation-play-state:paused]"
        style={{ width: 'max-content' }}
      >
        {duplicatedItems.map((item, index) => (
          <Link
            key={`${item.id}-${index}`}
            href={`/produit/${item.id}`}
            // SUPPRESSION DES CADRES : pas de bg-card, pas de shadow, pas de border.
            // Design épuré et moderne : image flottante + texte minimaliste.
            className="group mx-3 flex w-52 shrink-0 flex-col"
          >
            {/* Image avec coins arrondis et effet de zoom subtil au survol */}
            <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-muted transition-transform duration-500 group-hover:scale-105">
              {item.photo_url ? (
                <Image
                  src={item.photo_url}
                  alt={item.nom_produit}
                  fill
                  sizes="(max-width: 640px) 50vw, 20vw"
                  className="object-cover"
                  loading="lazy"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center p-2 text-center text-xs text-muted-foreground">
                  {item.nom_produit}
                </div>
              )}
              {/* Overlay sombre très léger au survol pour mettre en valeur l'interaction */}
              <div className="absolute inset-0 bg-black/0 transition-colors duration-300 group-hover:bg-black/5" />
            </div>

            {/* Texte minimaliste, sans fond ni cadre */}
            <div className="mt-3 space-y-1 px-1">
              <p className="line-clamp-2 text-sm font-semibold text-foreground transition-colors group-hover:text-primary">
                {item.nom_produit}
              </p>
              <p className="text-sm font-bold text-primary">
                {item.prix_vente.toLocaleString("fr-FR")} FCFA
              </p>
              <p className="truncate text-xs text-muted-foreground">
                {item.nom_public ?? "Boutique partenaire"}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}