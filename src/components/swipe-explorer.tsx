"use client";

import { useState, useEffect, useRef } from "react";
import { ExplorerOverlay } from "@/components/explorer-overlay";
import { Compass } from "lucide-react";

export function SwipeExplorer() {
  const [isOpen, setIsOpen] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  useEffect(() => {
    const handleTouchStart = (e: TouchEvent) => {
      touchStartX.current = e.touches[0].clientX;
      touchStartY.current = e.touches[0].clientY;
    };

    const handleTouchEnd = (e: TouchEvent) => {
      if (touchStartX.current === null || touchStartY.current === null) return;
      
      const endX = e.changedTouches[0].clientX;
      const endY = e.changedTouches[0].clientY;
      const diffX = endX - touchStartX.current;
      const diffY = endY - touchStartY.current;
      const screenWidth = window.innerWidth;

      // Vérifie si le swipe est principalement horizontal (plus de X que de Y)
      const isHorizontalSwipe = Math.abs(diffX) > Math.abs(diffY);
      
      // Détection du bord (gauche ou droite)
      const startedAtLeftEdge = touchStartX.current < 30;
      const startedAtRightEdge = touchStartX.current > screenWidth - 30;

      // Distance de swipe > 150px
      const isLongSwipe = Math.abs(diffX) > 150;

      if (isHorizontalSwipe && isLongSwipe && (startedAtLeftEdge || startedAtRightEdge)) {
        setIsOpen(true);
      }

      touchStartX.current = null;
      touchStartY.current = null;
    };

    document.addEventListener("touchstart", handleTouchStart, { passive: true });
    document.addEventListener("touchend", handleTouchEnd, { passive: true });

    return () => {
      document.removeEventListener("touchstart", handleTouchStart);
      document.removeEventListener("touchend", handleTouchEnd);
    };
  }, []);

  return (
    <>
      {/* Bouton flottant pour Desktop (caché sur mobile) */}
      <button
        onClick={() => setIsOpen(true)}
        className="fixed right-0 top-1/2 -translate-y-1/2 z-[100001] hidden md:flex h-12 w-6 items-center justify-center rounded-l-full bg-primary/10 text-primary hover:bg-primary/20 hover:w-8 transition-all duration-300 border-l border-t border-b border-primary/20"
        title="Explorer tous les produits"
      >
        <Compass className="h-4 w-4" />
      </button>

      {/* Overlay */}
      {isOpen && <ExplorerOverlay onClose={() => setIsOpen(false)} />}
    </>
  );
}