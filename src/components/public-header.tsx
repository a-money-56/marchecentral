"use client";

import Link from "next/link";
import { SearchBarDynamic } from "@/components/search-bar-dynamic";
import { CategoryNav } from "./category-nav";
import { AnnouncementBar } from "@/components/announcement-bar";
import { LanguageSwitcher } from "@/components/language-switcher";
import { useCart } from "@/context/cart-context";
import { ShoppingCart, User } from "lucide-react";
import { Suspense, useState, useEffect } from "react";

export function PublicHeader() {
  const { items, setIsOpen } = useCart();
  const cartCount = items.length;

  const [showCategoryNav, setShowCategoryNav] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      if (currentScrollY > lastScrollY && currentScrollY > 50) {
        setShowCategoryNav(false);
      } else if (currentScrollY <= 10) {
        setShowCategoryNav(true);
      }

      setLastScrollY(currentScrollY);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [lastScrollY]);

  return (
    <header style={{ position: "sticky", top: 0, zIndex: 100 }} className="shadow-md">
      {/* Barre d'annonce permanente */}
      <AnnouncementBar />

      {/* HEADER PRINCIPAL : TOUT EN ROUGE, 2 LIGNES COMPACTES */}
      <div className="bg-red-600">
        {/* LIGNE 1 : Logo MARCHECENTRAL centré */}
        <div className="mx-auto max-w-7xl px-4 py-2 md:py-2.5 text-center">
          <Link href="/" className="inline-block group">
            <div className="flex items-center justify-center gap-0">
              <span className="text-2xl sm:text-3xl md:text-4xl font-black tracking-tight text-white drop-shadow-sm">
                marche
              </span>
              <span className="text-2xl sm:text-3xl md:text-4xl font-black tracking-tight text-emerald-400 drop-shadow-sm">
                central
              </span>
            </div>
          </Link>
        </div>

        {/* LIGNE 2 : Barre de recherche + Icônes */}
        <div className="mx-auto max-w-7xl px-4 pb-2.5 md:pb-3">
          <div className="flex items-center gap-2 md:gap-3">
            {/* Barre de recherche centrée - CACHÉE SUR MOBILE */}
            <div className="hidden md:block flex-1 max-w-4xl mx-auto">
              <Suspense fallback={<div className="h-9 w-full rounded-full border border-white/30 bg-white/10 animate-pulse" />}>
                <SearchBarDynamic />
              </Suspense>
            </div>

            {/* Icônes à droite */}
            <div className="flex items-center gap-1 md:gap-2 shrink-0">
              <LanguageSwitcher />

              <button
                onClick={() => setIsOpen(true)}
                className="relative rounded-full p-1.5 md:p-2 text-white transition-colors hover:bg-white/10 active:scale-95 touch-manipulation"
                aria-label="Panier"
              >
                <ShoppingCart className="h-4 w-4 md:h-5 md:w-5" />
                {cartCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-3.5 w-3.5 md:h-4 md:w-4 items-center justify-center rounded-full bg-white text-red-600 text-[8px] md:text-[9px] font-bold shadow-sm">
                    {cartCount > 9 ? "9+" : cartCount}
                  </span>
                )}
              </button>

              <Link
                href="/profil"
                className="rounded-full p-1.5 md:p-2 text-white transition-colors hover:bg-white/10 active:scale-95 touch-manipulation"
                aria-label="Mon compte"
              >
                <User className="h-4 w-4 md:h-5 md:w-5" />
              </Link>
            </div>
          </div>

          {/* Barre de recherche mobile - VISIBLE UNIQUEMENT SUR MOBILE */}
          <div className="mt-2 md:hidden">
            <Suspense fallback={<div className="h-9 w-full rounded-full border border-white/30 bg-white/10 animate-pulse" />}>
              <SearchBarDynamic />
            </Suspense>
          </div>
        </div>
      </div>

      {/* NAVIGATION CATÉGORIES - FOND BLANC, TEXTE NOIR */}
      <nav
        className={`border-b border-slate-200 bg-white overflow-hidden transition-all duration-300 ease-in-out ${
          showCategoryNav ? "max-h-24 opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <div className="mx-auto max-w-7xl px-3 py-2 md:px-4 md:py-2.5">
          <Suspense fallback={<div className="flex items-center gap-2 overflow-x-auto pb-1 md:gap-3 md:pb-0"><div className="h-6 w-20 shrink-0 rounded-full bg-slate-100 animate-pulse" /><div className="h-6 w-24 shrink-0 rounded-full bg-slate-100 animate-pulse" /></div>}>
            <CategoryNav />
          </Suspense>
        </div>
      </nav>
    </header>
  );
}