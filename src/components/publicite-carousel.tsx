"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
// CORRECTION ICI : createSupabaseClient au lieu de createClient
import { createSupabaseClient } from "@/lib/supabase/client";

type Publicite = {
  id: string;
  nom: string;
  image_url: string;
  lien: string;
};

export function PubliciteCarousel() {
  const [publicites, setPublicites] = useState<Publicite[]>([]);
  const [indexActuel, setIndexActuel] = useState(0);
  const [estEnPause, setEstEnPause] = useState(false);
  const [chargement, setChargement] = useState(true);

  // CORRECTION ICI : utilisation de createSupabaseClient()
  const supabase = createSupabaseClient();

  // Charger les publicités actives au montage
  useEffect(() => {
    async function chargerPublicites() {
      const aujourdHui = new Date().toISOString().split("T")[0];

      const { data, error } = await supabase
        .from("publicites")
        .select("id, nom, image_url, lien")
        .eq("actif", true)
        .lte("date_debut", aujourdHui)
        .or(`date_fin.is.null,date_fin.gte.${aujourdHui}`)
        .order("ordre", { ascending: true });

      if (error) {
        console.error("Erreur chargement publicités:", error);
      } else {
        setPublicites(data || []);
      }
      setChargement(false);
    }

    chargerPublicites();
  }, [supabase]);

  // Auto-play toutes les 5 secondes
  useEffect(() => {
    if (estEnPause || publicites.length <= 1) return;

    const intervalle = setInterval(() => {
      setIndexActuel((prev) => (prev + 1) % publicites.length);
    }, 5000);

    return () => clearInterval(intervalle);
  }, [estEnPause, publicites.length]);

  // Si aucune publicité active ou en chargement, ne rien afficher (ne casse pas la page)
  if (chargement || publicites.length === 0) {
    return null;
  }

  const precedent = () => {
    setIndexActuel((prev) => (prev - 1 + publicites.length) % publicites.length);
  };

  const suivant = () => {
    setIndexActuel((prev) => (prev + 1) % publicites.length);
  };

  return (
    <section
      className="mx-auto max-w-7xl px-4 py-8"
      onMouseEnter={() => setEstEnPause(true)}
      onMouseLeave={() => setEstEnPause(false)}
    >
      {/* En-tête */}
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Annonces sponsorisées
        </h2>
        {publicites.length > 1 && (
          <div className="flex gap-1.5">
            {publicites.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setIndexActuel(idx)}
                className={`h-2 w-2 rounded-full transition-all ${
                  idx === indexActuel
                    ? "w-6 bg-primary"
                    : "bg-muted-foreground/30 hover:bg-muted-foreground/50"
                }`}
                aria-label={`Aller à la publicité ${idx + 1}`}
              />
            ))}
          </div>
        )}
      </div>

      {/* Carousel */}
      <div className="relative">
        {/* Conteneur des cartes */}
        <div className="overflow-hidden rounded-2xl border border-border/50 bg-card shadow-sm">
          <div
            className="flex transition-transform duration-500 ease-out"
            style={{ transform: `translateX(-${indexActuel * 100}%)` }}
          >
            {publicites.map((pub) => (
              <Link
                key={pub.id}
                href={pub.lien}
                className="group relative flex min-w-full flex-col items-center justify-center p-8 md:p-12"
              >
                <div className="relative h-48 w-full max-w-md overflow-hidden rounded-xl bg-muted md:h-64">
                  <img
                    src={pub.image_url}
                    alt={pub.nom}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <p className="mt-4 text-lg font-semibold text-foreground">
                  {pub.nom}
                </p>
              </Link>
            ))}
          </div>
        </div>

        {/* Flèches de navigation */}
        {publicites.length > 1 && (
          <>
            <button
              onClick={precedent}
              className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2 shadow-lg backdrop-blur-sm transition-all hover:bg-white hover:scale-110"
              aria-label="Publicité précédente"
            >
              <ChevronLeft className="h-5 w-5 text-foreground" />
            </button>
            <button
              onClick={suivant}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2 shadow-lg backdrop-blur-sm transition-all hover:bg-white hover:scale-110"
              aria-label="Publicité suivante"
            >
              <ChevronRight className="h-5 w-5 text-foreground" />
            </button>
          </>
        )}
      </div>
    </section>
  );
}