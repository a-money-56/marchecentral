"use client";

import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";

export function ScrollToTop() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const toggleVisibility = () => {
      if (window.scrollY > 300) {
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }
    };

    window.addEventListener("scroll", toggleVisibility);
    return () => window.removeEventListener("scroll", toggleVisibility);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  if (!isVisible) return null;

  return (
    <button
      onClick={scrollToTop}
      aria-label="Remonter en haut de la page"
      // CORRECTION POSITION :
      // - Mobile : bottom-40 (160px) → au-dessus du bouton paiement (bottom-28 = 112px + h-14 = 56px = 168px max)
      // - Desktop (md:) : bottom-48 (192px) → largement au-dessus du bouton paiement pour éviter tout chevauchement
      // - Opacité minimale maintenue : opacity-10 au repos, opacity-30 au hover
      // - z-50 pour rester au-dessus du bouton paiement (z-40)
      className="fixed bottom-40 right-5 z-50 flex h-11 w-11 items-center justify-center rounded-full bg-amber-600 text-white shadow-lg transition-all duration-300 hover:scale-110 active:scale-95 opacity-10 hover:opacity-30 md:bottom-48"
    >
      <ArrowUp className="h-5 w-5" />
    </button>
  );
}