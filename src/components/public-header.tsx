"use client";

import Link from "next/link";
import { SearchBar } from "@/components/search-bar";
import { CATEGORIES } from "@/lib/categories";

function CategoryIcon({ categorie }: { categorie: string }) {
  const props = {
    xmlns: "http://www.w3.org/2000/svg",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className: "h-4 w-4 md:h-5 md:w-5",
  };

  switch (categorie) {
    case "Électricité":
      return (
        <svg {...props}>
          <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
        </svg>
      );
    case "BTP":
      return (
        <svg {...props}>
          <path d="M2 18a1 1 0 0 0 1 1h18a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1H3a1 1 0 0 0-1 1v2z" />
          <path d="M10 10V5a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v5" />
          <path d="M4 15v-3a6 6 0 0 1 6-6" />
          <path d="M14 6a6 6 0 0 1 6 6v3" />
        </svg>
      );
    case "Plomberie":
      return (
        <svg {...props}>
          <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
        </svg>
      );
    case "Réseaux & Télécom":
      return (
        <svg {...props}>
          <path d="M2 8.82a15 15 0 0 1 20 0" />
          <path d="M5 13a10 10 0 0 1 14 0" />
          <path d="M8.5 16.5a5 5 0 0 1 7 0" />
          <line x1="12" x2="12.01" y1="20" y2="20" />
        </svg>
      );
    case "Prestataires":
      return (
        <svg {...props}>
          <path d="M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
          <rect width="20" height="14" x="2" y="6" rx="2" />
        </svg>
      );
    case "Location voitures":
      return (
        <svg {...props}>
          <path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2" />
          <circle cx="7" cy="17" r="2" />
          <path d="M9 17h6" />
          <circle cx="17" cy="17" r="2" />
        </svg>
      );
    default:
      return (
        <svg {...props}>
          <line x1="3" x2="21" y1="22" y2="22" />
          <line x1="6" x2="6" y1="18" y2="11" />
          <line x1="10" x2="10" y1="18" y2="11" />
          <line x1="14" x2="14" y1="18" y2="11" />
          <line x1="18" x2="18" y1="18" y2="11" />
          <polygon points="12 2 20 7 4 7" />
        </svg>
      );
  }
}

export function PublicHeader() {
  return (
    <header
      style={{ position: "sticky", top: 0, zIndex: 100 }}
      className="border-b border-border/50 bg-card shadow-md"
    >
      <div className="mx-auto max-w-7xl px-4 py-4">
        {/* Desktop : logo | recherche | Compte — Mobile : logo+Compte puis recherche */}
        <div className="flex items-center justify-between gap-4 md:gap-6">
          <Link href="/" className="group flex shrink-0 items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary via-primary/90 to-primary/70 shadow-lg transition-transform group-hover:scale-105">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-6 w-6 text-primary-foreground"
              >
                <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                <polyline points="9 22 9 12 15 12 15 22" />
              </svg>
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-black tracking-tight text-foreground md:text-2xl">
                MARCHÉ
              </span>
              <span className="-mt-1 text-xl font-black tracking-tight text-primary md:text-2xl">
                CENTRAL
              </span>
            </div>
          </Link>

          <div className="hidden flex-1 justify-center md:flex">
            <SearchBar />
          </div>

          <Link
            href="/profil"
            className="shrink-0 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground md:text-base"
          >
            Compte
          </Link>
        </div>

        {/* Recherche pleine largeur sur mobile */}
        <div className="mt-3 md:hidden">
          <SearchBar />
        </div>
      </div>

      {/* Barre de catégories */}
      <nav className="border-t border-border/30 bg-muted/30">
        <div className="mx-auto max-w-7xl px-4 py-2.5 md:py-3">
          <div className="no-scrollbar flex items-center gap-1 overflow-x-auto md:gap-3">
            <Link
              href="/recherche"
              className="shrink-0 rounded-lg px-3 py-2 text-sm font-semibold text-primary transition-colors hover:bg-accent md:px-5 md:py-3 md:text-lg"
            >
              Tout voir
            </Link>
            {CATEGORIES.map((cat) => (
              <Link
                key={cat}
                href={`/recherche?categorie=${encodeURIComponent(cat)}`}
                className="flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent hover:text-primary md:gap-2 md:px-5 md:py-3 md:text-lg"
              >
                <CategoryIcon categorie={cat} />
                <span>{cat}</span>
              </Link>
            ))}
          </div>
        </div>
      </nav>
    </header>
  );
}