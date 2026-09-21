"use client";

import Link from "next/link";
import { SearchBarDynamic } from "@/components/search-bar-dynamic";
import { CategoryNav } from "./category-nav";
import { AnnouncementBar } from "@/components/announcement-bar"; // <-- AJOUTÉ
import { useCart } from "@/context/cart-context";
import { useLanguage } from "@/context/language-context";
import { LanguageSwitcher } from "@/components/language-switcher";
import { ShoppingCart, User } from "lucide-react";
import { Suspense, useState, useEffect } from "react";

export function PublicHeader() {
  const { items, setIsOpen } = useCart();
  const { t } = useLanguage();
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
    <header style={{ position: "sticky", top: 0, zIndex: 100 }} className="border-b border-zinc-800 bg-card shadow-md transition-shadow duration-300">
      
      {/* Barre d'annonce permanente (Option A : Tout en haut) */}
      <AnnouncementBar />

      <div className="mx-auto max-w-7xl px-3 py-3 md:px-4 md:py-4">
        <div className="flex items-center justify-between gap-2 md:gap-6">
          <Link href="/" className="group flex shrink-0 items-center gap-2 md:gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border-2 border-black bg-white shadow-sm transition-transform group-hover:scale-105 md:h-11 md:w-11">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" className="h-5 w-5 md:h-6 md:w-6">
                <path d="M6 28 L6 14 L12 22 L18 14 L18 28" fill="none" stroke="#000000" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M32 16 C32 13 29 11 26 11 C23 11 20 14 20 17 L20 23 C20 26 23 29 26 29 C29 29 32 26 32 24" fill="none" stroke="#000000" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <div className="flex items-center">
              <span className="text-lg font-black tracking-tight text-foreground md:text-2xl">marche</span>
              <span className="text-lg font-black tracking-tight text-primary md:text-2xl">central</span>
            </div>
          </Link>

          <div className="hidden flex-1 justify-center md:flex">
            <Suspense fallback={<div className="h-10 w-full rounded-l-lg border border-r-0 border-input bg-muted animate-pulse" />}>
              <SearchBarDynamic />
            </Suspense>
          </div>

          <div className="flex shrink-0 items-center gap-2 md:gap-4">
            <LanguageSwitcher />
            <button 
              onClick={() => setIsOpen(true)}
              className="relative rounded-full p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground active:scale-95 touch-manipulation"
              aria-label={t.header.openCart}
            >
              <ShoppingCart className="h-5 w-5 md:h-6 md:w-6" />
              {cartCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 w-4 md:h-5 md:w-5 items-center justify-center rounded-full bg-red-600 text-[9px] md:text-[10px] font-bold text-white shadow-sm">
                  {cartCount > 9 ? "9+" : cartCount}
                </span>
              )}
            </button>
            <Link 
              href="/profil" 
              className="flex items-center gap-1.5 rounded-full p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground active:scale-95 touch-manipulation md:px-3 md:py-1.5 md:text-sm md:font-semibold"
            >
              <User className="h-5 w-5 md:h-4 md:w-4" />
              <span className="hidden md:block">{t.header.account}</span>
            </Link>
          </div>
        </div>

        <div className="mt-3 md:hidden">
          <Suspense fallback={<div className="h-10 w-full rounded-l-lg border border-r-0 border-input bg-muted animate-pulse" />}>
            <SearchBarDynamic />
          </Suspense>
        </div>
      </div>

      <nav 
        className={`border-t border-zinc-800 bg-black overflow-hidden transition-all duration-300 ease-in-out ${
          showCategoryNav ? "max-h-24 opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <div className="mx-auto max-w-7xl px-3 py-2.5 md:px-4 md:py-3">
          <Suspense fallback={<div className="flex items-center gap-2 overflow-x-auto pb-1 md:gap-3 md:pb-0"><div className="h-8 w-20 shrink-0 rounded-full bg-zinc-800 animate-pulse" /><div className="h-8 w-24 shrink-0 rounded-full bg-zinc-800 animate-pulse" /><div className="h-8 w-20 shrink-0 rounded-full bg-zinc-800 animate-pulse" /></div>}>
            <CategoryNav />
          </Suspense>
        </div>
      </nav>
    </header>
  );
}