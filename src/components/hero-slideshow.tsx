"use client";

import Link from "next/link";
import Image from "next/image"; // <-- IMPORT NEXT.JS IMAGE
import { useEffect, useState } from "react";

type Slide = {
  id: string;
  nom_produit: string;
  photo_url: string;
  prix_vente: number;
  categorie: string;
};

type Props = { slides: Slide[] };

export function HeroSlideshow({ slides }: Props) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [slides.length]);

  if (slides.length === 0) return null;

  const current = slides[index];

  return (
    <section className="w-full overflow-hidden bg-gradient-to-br from-primary/10 via-background to-primary/5">
      <div className="mx-auto max-w-7xl px-4 py-12 md:py-20">
        <div className="grid gap-8 md:grid-cols-2 md:items-center">
          
          {/* Image optimisée avec Next.js */}
          <div className="relative aspect-square overflow-hidden rounded-2xl bg-card shadow-2xl md:aspect-[4/3]">
            <Image
              src={current.photo_url}
              alt={current.nom_produit}
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover transition-opacity duration-500"
              priority={index === 0} // Le premier slide se charge en priorité (LCP)
            />
            <div className="absolute left-4 top-4 z-10 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground">
              {current.categorie}
            </div>
          </div>

          {/* Contenu */}
          <div className="space-y-4 text-center md:text-left">
            <h2 className="text-3xl font-extrabold tracking-tight md:text-4xl lg:text-5xl">
              {current.nom_produit}
            </h2>
            <p className="text-2xl font-bold text-primary md:text-3xl">
              {current.prix_vente.toLocaleString("fr-FR")} FCFA
            </p>
            <p className="text-sm text-muted-foreground">
              Disponible chez un vendeur vérifié sur Marché Central
            </p>
            <div className="flex flex-col gap-3 sm:flex-row sm:justify-center md:justify-start">
              <Link
                href={`/produit/${current.id}`}
                className="rounded-lg bg-primary px-6 py-3 text-center font-semibold text-primary-foreground shadow-lg hover:bg-primary/90"
              >
                Voir le produit
              </Link>
              <Link
                href={`/negocier/${current.id}`}
                className="rounded-lg border-2 border-primary px-6 py-3 text-center font-semibold text-primary hover:bg-primary hover:text-primary-foreground"
              >
                Négocier maintenant
              </Link>
            </div>

            {slides.length > 1 && (
              <div className="flex justify-center gap-2 md:justify-start">
                {slides.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setIndex(i)}
                    className={`h-2 rounded-full transition-all ${
                      i === index ? "w-8 bg-primary" : "w-2 bg-muted-foreground/30"
                    }`}
                    aria-label={`Aller au slide ${i + 1}`}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}