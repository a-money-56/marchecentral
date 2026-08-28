"use client";

import { useState, useEffect } from "react";
import { Search } from "lucide-react";

// Liste des phrases qui vont défiler dans le placeholder
const phrases = [
  "chaussures pour homme",
  "vêtement pour bébé",
  "voiture de luxe",
  "câble électrique 16mm",
  "robinet mitigeur",
  "routeur Wi-Fi Cisco",
  "ciment CPJ 45",
  "disjoncteur modulaire",
  "climatiseur split",
  "tuyau PVC 100mm"
];

export function SearchBar() {
  const [index, setIndex] = useState(0);
  const [displayedText, setDisplayedText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const currentPhrase = phrases[index];
    const typingSpeed = isDeleting ? 40 : 80; // Vitesse d'effacement vs vitesse de frappe
    const pauseTime = 2000; // Pause de 2 secondes quand le mot est complet

    const timer = setTimeout(() => {
      if (!isDeleting && displayedText === currentPhrase) {
        // Pause avant d'effacer
        setTimeout(() => setIsDeleting(true), pauseTime);
      } else if (isDeleting && displayedText === "") {
        // Passage au mot suivant
        setIsDeleting(false);
        setIndex((prev) => (prev + 1) % phrases.length);
      } else {
        // Animation de frappe ou d'effacement
        setDisplayedText((prev) =>
          isDeleting
            ? currentPhrase.substring(0, prev.length - 1)
            : currentPhrase.substring(0, prev.length + 1)
        );
      }
    }, isDeleting && displayedText === currentPhrase ? pauseTime : typingSpeed);

    return () => clearTimeout(timer);
  }, [displayedText, isDeleting, index]);

  return (
    <div className="relative w-full max-w-md">
      <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      <input
        type="text"
        placeholder={`Rechercher : ${displayedText}...`}
        className="w-full rounded-lg border border-input bg-background pl-10 pr-4 py-2.5 text-sm shadow-sm transition-all focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
      />
      {/* Petit curseur clignotant optionnel pour renforcer l'effet */}
      <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-0.5 animate-pulse bg-primary" />
    </div>
  );
}