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

  // Effet ascenseur pour PC uniquement : change de ligne toutes les 4 secondes
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentLine((prev) => (prev === 0 ? 1 : 0));
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div
      className={`bg-amber-500 text-white overflow-hidden transition-all duration-300 ease-linear ${
        // Mobile : max-h-24 pour permettre 3 lignes | PC : max-h-6 pour 1 ligne
        isVisible ? "sm:max-h-6 max-h-24 py-1 sm:py-0" : "max-h-0 py-0"
      }`}
    >
      <div className="mx-auto max-w-7xl px-2 sm:px-4 flex flex-col sm:flex-row items-center gap-2 text-[11px] sm:text-xs">
        
        {/* MOBILE : Affichage sur 3 lignes distinctes, centré, sans coupure */}
        <div className="sm:hidden text-center w-full leading-tight space-y-0.5">
          <p className="font-semibold">🚚 Livraison Gratuite — Tricycle, Voiture, Moto inclus.</p>
          <p className="text-amber-100 italic text-[10px]">(Supplément pour les grosses quantités</p>
          <p className="text-amber-100 italic text-[10px]">dépassant nos moyens de transport)</p>
        </div>

        {/* PC : Conserve le comportement actuel (Zone de texte avec effet ascenseur) */}
        <div className="hidden sm:flex flex-1 items-center gap-3 min-w-0">
          <div className="flex-1 h-6 overflow-hidden relative min-w-0">
            <div
              className="flex flex-col h-12 transition-transform duration-500 ease-in-out"
              style={{ transform: `translateY(-${currentLine * 50}%)` }}
            >
              {/* Ligne 1 */}
              <div className="h-6 flex items-center px-1">
                <span className="block w-full truncate">🚚 Livraison Gratuite — Tricycle, Voiture, Moto inclus.</span>
              </div>
              {/* Ligne 2 */}
              <div className="h-6 flex items-center px-1 text-amber-100 text-xs italic">
                <span className="block w-full truncate">(Supplément pour les grosses quantités dépassant nos moyens de transport)</span>
              </div>
            </div>
          </div>
        </div>

        {/* BOUTON WHATSAPP (Mobile & PC) */}
        <a 
          href="https://wa.me/237690874086" 
          target="_blank" 
          rel="noopener noreferrer" 
          className="flex items-center gap-1 bg-white text-amber-600 px-2 sm:px-3 py-1 sm:py-0.5 rounded-full text-[10px] sm:text-xs font-bold hover:bg-amber-50 transition-colors shrink-0 whitespace-nowrap mx-auto sm:mx-0"
        >
          <MessageCircle className="h-3 w-3 sm:h-3.5 sm:w-3.5 shrink-0" /> 
          <span className="hidden sm:inline">Commandez par WhatsApp au </span>
          <span className="font-black">690 87 40 86</span>
        </a>
      </div>
    </div>
  );
}