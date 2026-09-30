"use client";

import { useState, useEffect } from "react";
import { MessageCircle, Phone } from "lucide-react";

export function AnnouncementBar() {
  const [isVisible, setIsVisible] = useState(true);
  const [currentLine, setCurrentLine] = useState(0);

  // Gestion du masquage au scroll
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

  // Effet ascenseur : change de ligne toutes les 4 secondes
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentLine((prev) => (prev === 0 ? 1 : 0));
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div
      className={`bg-amber-500 text-white overflow-hidden transition-all duration-300 ease-linear ${
        isVisible ? "h-6" : "h-0"
      }`}
    >
      <div className="h-6 mx-auto max-w-7xl px-2 sm:px-4 flex items-center justify-between gap-2 text-xs sm:text-sm">
        
        {/* Zone de texte avec effet ascenseur (prend l'espace disponible) */}
        <div className="flex-1 h-6 overflow-hidden relative min-w-0">
          <div 
            className="absolute inset-0 flex flex-col transition-transform duration-500 ease-in-out"
            style={{ transform: `translateY(-${currentLine * 100}%)` }}
          >
            {/* Ligne 1 */}
            <div className="h-6 flex items-center justify-center sm:justify-start gap-1 px-1 whitespace-nowrap">
              <span>🚚 Livraison Gratuite — Tricycle, Voiture, Moto inclus.</span>
            </div>
            {/* Ligne 2 */}
            <div className="h-6 flex items-center justify-center sm:justify-start text-amber-100 text-[10px] sm:text-xs italic px-1 whitespace-nowrap">
              <span>(Supplément pour les grosses quantités dépassant nos moyens de transport)</span>
            </div>
          </div>
        </div>

        {/* Zone de contact fixe (toujours visible) - Style Glotelho */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          <a 
            href="https://wa.me/237690874086" 
            target="_blank" 
            rel="noopener noreferrer" 
            className="flex items-center gap-1 bg-white text-amber-600 px-2 py-0.5 rounded-full text-[10px] sm:text-xs font-bold hover:bg-amber-50 transition-colors shrink-0"
          >
            <MessageCircle className="h-3 w-3 sm:h-3.5 sm:w-3.5" /> 
            <span className="hidden sm:inline">Commandez par WhatsApp au </span>
            <span className="font-black">690 87 40 86</span>
          </a>
        </div>
      </div>
    </div>
  );
}