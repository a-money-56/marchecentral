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
    }, 4000); // 4 secondes d'affichage par ligne
    return () => clearInterval(interval);
  }, []);

  return (
    <div
      className={`bg-amber-500 text-white text-xs sm:text-sm font-semibold overflow-hidden transition-all duration-300 ease-linear ${
        isVisible ? "h-12" : "h-0"
      }`}
    >
      <div className="h-12 mx-auto max-w-7xl px-2 sm:px-4 flex items-center justify-between gap-2">
        
        {/* Zone de texte avec effet ascenseur */}
        <div className="flex-1 h-12 overflow-hidden relative min-w-0">
          <div 
            className="absolute inset-0 flex flex-col transition-transform duration-500 ease-in-out"
            style={{ transform: `translateY(-${currentLine * 100}%)` }}
          >
            {/* Ligne 1 */}
            <div className="h-12 flex items-center justify-center sm:justify-start gap-1.5 px-1">
              <span className="shrink-0">🚚</span>
              <span className="truncate">Livraison Gratuite — Tricycle, Voiture, Moto inclus.</span>
            </div>
            {/* Ligne 2 */}
            <div className="h-12 flex items-center justify-center sm:justify-start text-amber-100 text-[10px] sm:text-xs italic px-1">
              <span className="truncate">(Supplément pour les grosses quantités dépassant nos moyens de transport)</span>
            </div>
          </div>
        </div>

        {/* Zone de contact (compacte sur mobile, complète sur PC) */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <span className="hidden sm:inline text-amber-100">|</span>
          <a href="tel:+237690874086" className="flex items-center gap-1 hover:text-amber-100 transition-colors shrink-0">
            <Phone className="h-3.5 w-3.5 sm:h-4 sm:w-4" /> 
            <span className="hidden sm:inline">Appeler</span>
          </a>
          <a href="https://wa.me/237690874086" target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 hover:text-amber-100 transition-colors shrink-0">
            <MessageCircle className="h-3.5 w-3.5 sm:h-4 sm:w-4" /> 
            <span className="hidden sm:inline">Nous écrire</span>
          </a>
        </div>
      </div>
    </div>
  );
}