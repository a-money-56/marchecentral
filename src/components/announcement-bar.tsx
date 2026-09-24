"use client";

import { useState, useEffect } from "react";
import { MessageCircle, Phone } from "lucide-react";

export function AnnouncementBar() {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      if (currentScrollY > 50) {
        setIsVisible(false);
      } else if (currentScrollY === 0) {
        setIsVisible(true);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    // CONTENEUR EXTÉRIEUR : Gère UNIQUEMENT la hauteur et le masquage. PAS de padding ici.
    <div
      className={`bg-amber-500 text-white text-xs sm:text-sm font-semibold text-center transition-all duration-300 ease-in-out overflow-hidden ${
        isVisible ? "max-h-24 opacity-100" : "max-h-0 opacity-0"
      }`}
    >
      {/* CONTENEUR INTÉRIEUR : Gère l'espacement (padding) et le contenu. 
          Grâce à overflow-hidden du parent, le padding est instantanément "coupé" 
          lorsque la hauteur atteint 0, éliminant tout espace fantôme. */}
      <div className="mx-auto max-w-7xl px-4 py-2 flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-4">
        <span className="flex items-center gap-1.5">
          🚚 Livraison Gratuite — Tricycle, Voiture, Moto inclus.
        </span>
        <span className="hidden sm:inline text-amber-100">|</span>
        <span className="text-amber-100 text-[10px] sm:text-xs italic">
          (Supplément pour les grosses quantités dépassant nos moyens de transport)
        </span>
        <div className="flex items-center gap-3 mt-1 sm:mt-0 sm:ml-4">
          <a href="tel:+237690874086" className="flex items-center gap-1 hover:text-amber-100 transition-colors">
            <Phone className="h-3.5 w-3.5" /> Appeler
          </a>
          <a href="https://wa.me/237690874086" target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 hover:text-amber-100 transition-colors">
            <MessageCircle className="h-3.5 w-3.5" /> Nous écrire
          </a>
        </div>
      </div>
    </div>
  );
}