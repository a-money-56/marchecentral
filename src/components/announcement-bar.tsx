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
    // MODIFICATION ICI : Retrait de "opacity-0" et "opacity-100"
    // La bannière reste toujours visible (opacity implicite à 100%)
    // Seule la hauteur change, créant un vrai effet de glissement vers le haut
    <div
      className={`bg-amber-500 text-white text-xs sm:text-sm font-semibold text-center overflow-hidden transition-all duration-300 ease-linear ${
        isVisible ? "h-12" : "h-0"
      }`}
    >
      <div className="h-12 mx-auto max-w-7xl px-4 flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-4">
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