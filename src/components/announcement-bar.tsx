"use client";

import { useState, useEffect } from "react";
import { MessageCircle } from "lucide-react";

export function AnnouncementBar() {
  const [isVisible, setIsVisible] = useState(true);
  const [currentLine, setCurrentLine] = useState(0);

  // Gestion du masquage au scroll
  useEffect(() => {
    const handleScroll = () => {
      setIsVisible(window.scrollY <= 50);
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
        isVisible ? "h-12" : "h-0"
      }`}
    >
      <div className="h-12 mx-auto max-w-7xl px-2 sm:px-4 flex items-center justify-between gap-2 sm:gap-4 text-xs sm:text-sm">
        
        {/* Zone de texte avec effet ascenseur (prend TOUT l'espace disponible) */}
        <div className="flex-1 h-12 overflow-hidden relative min-w-0">
          <div 
            className="flex flex-col h-24 transition-transform duration-500 ease-in-out"
            style={{ transform: `translateY(-${currentLine * 50}%)` }}
          >
            {/* Ligne 1 */}
            <div className="h-12 flex items-center px-1">
              <span className="block w-full truncate">🚚 Livraison Gratuite — Tricycle, Voiture, Moto inclus.</span>
            </div>
            {/* Ligne 2 */}
            <div className="h-12 flex items-center px-1 text-amber-100 text-[10px] sm:text-xs italic">
              <span className="block w-full truncate">(Supplément pour les grosses quantités dépassant nos moyens de transport)</span>
            </div>
          </div>
        </div>

        {/* Zone de contact fixe - Ne rétrécit jamais, reste sur une ligne */}
        <a 
          href="https://wa.me/237690874086" 
          target="_blank" 
          rel="noopener noreferrer" 
          className="flex items-center gap-1 sm:gap-2 bg-white text-amber-600 px-2 sm:px-3 py-1 sm:py-1.5 rounded-full text-[10px] sm:text-xs font-bold hover:bg-amber-50 transition-colors shrink-0 whitespace-nowrap"
        >
          <MessageCircle className="h-3 w-3 sm:h-4 sm:w-4 shrink-0" /> 
          <span className="hidden sm:inline">Commandez par WhatsApp au </span>
          <span className="font-black">690 87 40 86</span>
        </a>
      </div>
    </div>
  );
}