"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, ArrowRight, Sparkles } from "lucide-react";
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

  const supabase = createSupabaseClient();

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

  useEffect(() => {
    if (estEnPause || publicites.length <= 1) return;

    const intervalle = setInterval(() => {
      setIndexActuel((prev) => (prev + 1) % publicites.length);
    }, 6000); // 6 secondes pour laisser le temps de lire

    return () => clearInterval(intervalle);
  }, [estEnPause, publicites.length]);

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
      className="relative w-full overflow-hidden bg-black"
      onMouseEnter={() => setEstEnPause(true)}
      onMouseLeave={() => setEstEnPause(false)}
    >
      {/* Conteneur principal avec hauteur immersive */}
      <div className="relative h-[400px] md:h-[500px] lg:h-[600px] w-full">
        
        {/* Slides */}
        <div
          className="flex h-full w-full transition-transform duration-700 ease-out"
          style={{ transform: `translateX(-${indexActuel * 100}%)` }}
        >
          {publicites.map((pub, idx) => (
            <div key={pub.id} className="relative min-w-full h-full">
              {/* Image de fond avec optimisation CDN et effet de zoom subtil */}
              <img
                src={pub.image_url}
                alt={pub.nom}
                fetchPriority={idx === indexActuel ? "high" : "low"}
                loading={idx === indexActuel ? "eager" : "lazy"}
                className={`absolute inset-0 h-full w-full object-cover transition-transform duration-[2000ms] ease-out ${
                  idx === indexActuel ? "scale-105" : "scale-100"
                }`}
              />
              
              {/* Dégradé sombre pour la lisibilité du texte (style cinématographique) */}
              <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/50 to-transparent" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

              {/* Contenu textuel animé */}
              <div className="relative z-10 flex h-full max-w-7xl mx-auto px-6 md:px-12 lg:px-16 items-center">
                <div className="max-w-2xl space-y-6">
                  
                  {/* Badge Sponsorisé */}
                  <div className={`inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-sm font-medium text-white backdrop-blur-md border border-white/20 transition-all duration-500 ${
                    idx === indexActuel ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
                  }`}>
                    <Sparkles className="h-4 w-4 text-yellow-400" />
                    <span>Annonce Sponsorisée</span>
                  </div>

                  {/* Titre de la boutique */}
                  <h2 className={`text-4xl md:text-5xl lg:text-6xl font-black text-white leading-tight tracking-tight transition-all duration-700 delay-100 ${
                    idx === indexActuel ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
                  }`}>
                    {pub.nom}
                  </h2>

                  {/* Description / CTA */}
                  <div className={`transition-all duration-700 delay-200 ${
                    idx === indexActuel ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
                  }`}>
                    <Link
                      href={pub.lien}
                      className="group inline-flex items-center gap-3 rounded-xl bg-primary px-8 py-4 text-lg font-bold text-primary-foreground shadow-2xl shadow-primary/30 transition-all hover:bg-primary/90 hover:scale-105 hover:shadow-primary/50"
                    >
                      Découvrir la boutique
                      <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
            ))}
        </div>

        {/* Flèches de navigation (Glassmorphism) */}
        {publicites.length > 1 && (
          <>
            <button
              onClick={precedent}
              className="absolute left-4 md:left-8 top-1/2 z-20 -translate-y-1/2 rounded-full bg-white/10 p-3 text-white backdrop-blur-md border border-white/20 shadow-lg transition-all hover:bg-white/20 hover:scale-110 active:scale-95"
              aria-label="Publicité précédente"
            >
              <ChevronLeft className="h-6 w-6 md:h-8 md:w-8" />
            </button>
            <button
              onClick={suivant}
              className="absolute right-4 md:right-8 top-1/2 z-20 -translate-y-1/2 rounded-full bg-white/10 p-3 text-white backdrop-blur-md border border-white/20 shadow-lg transition-all hover:bg-white/20 hover:scale-110 active:scale-95"
              aria-label="Publicité suivante"
            >
              <ChevronRight className="h-6 w-6 md:h-8 md:w-8" />
            </button>
          </>
        )}

        {/* Indicateurs de pagination (Points) */}
        {publicites.length > 1 && (
          <div className="absolute bottom-6 left-1/2 z-20 flex -translate-x-1/2 gap-2">
            {publicites.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setIndexActuel(idx)}
                className={`h-2 rounded-full transition-all duration-300 ${
                  idx === indexActuel
                    ? "w-8 bg-primary"
                    : "w-2 bg-white/40 hover:bg-white/70"
                }`}
                aria-label={`Aller à la publicité ${idx + 1}`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}