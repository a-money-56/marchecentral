import Link from "next/link";
import { SearchBar } from "@/components/search-bar";
import { Suspense } from "react";
import { CategoryNav } from "./category-nav";

export function PublicHeader() {
  return (
    <header
      style={{ position: "sticky", top: 0, zIndex: 100 }}
      className="border-b border-zinc-800 bg-card shadow-md"
    >
      <div className="mx-auto max-w-7xl px-4 py-3 md:py-4">
        <div className="flex items-center justify-between gap-4 md:gap-6">
          <Link href="/" className="group flex shrink-0 items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg border-2 border-black bg-white shadow-sm transition-transform group-hover:scale-105 md:h-12 md:w-12">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 40 40"
                className="h-6 w-6 md:h-7 md:w-7"
              >
                <path
                  d="M6 28 L6 14 L12 22 L18 14 L18 28"
                  fill="none"
                  stroke="#000000"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M32 16 C32 13 29 11 26 11 C23 11 20 14 20 17 L20 23 C20 26 23 29 26 29 C29 29 32 26 32 24"
                  fill="none"
                  stroke="#000000"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <div className="flex items-center">
              <span className="text-xl font-black tracking-tight text-foreground md:text-2xl">
                marche
              </span>
              <span className="text-xl font-black tracking-tight text-primary md:text-2xl">
                central
              </span>
            </div>
          </Link>

          {/* CORRECTION ICI : Suspense autour de SearchBar (Desktop) */}
          <div className="hidden flex-1 justify-center md:flex">
            <Suspense fallback={
              <div className="h-10 w-full rounded-l-lg border border-r-0 border-input bg-muted animate-pulse" />
            }>
              <SearchBar />
            </Suspense>
          </div>

          <Link
            href="/profil"
            className="shrink-0 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground md:text-base"
          >
            Compte
          </Link>
        </div>

        {/* CORRECTION ICI : Suspense autour de SearchBar (Mobile) */}
        <div className="mt-3 md:hidden">
          <Suspense fallback={
            <div className="h-10 w-full rounded-l-lg border border-r-0 border-input bg-muted animate-pulse" />
          }>
            <SearchBar />
          </Suspense>
        </div>
      </div>

      <nav className="border-t border-zinc-800 bg-black">
        <div className="mx-auto max-w-7xl px-4 py-2.5 md:py-3">
          <Suspense fallback={
            <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1 md:gap-3 md:pb-0">
              <div className="h-9 w-24 rounded-full bg-zinc-800 animate-pulse" />
              <div className="h-9 w-32 rounded-full bg-zinc-800 animate-pulse" />
              <div className="h-9 w-28 rounded-full bg-zinc-800 animate-pulse" />
              <div className="h-9 w-36 rounded-full bg-zinc-800 animate-pulse" />
            </div>
          }>
            <CategoryNav />
          </Suspense>
        </div>
      </nav>
    </header>
  );
}