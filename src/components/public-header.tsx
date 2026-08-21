"use client";

import Link from "next/link";
import { SearchBar } from "@/components/search-bar";

export function PublicHeader() {
  return (
    <header className="sticky top-0 z-10 border-b border-border bg-card">
      <div className="mx-auto flex max-w-5xl items-center gap-4 px-4 py-3">
        <Link
          href="/"
          className="text-base font-extrabold tracking-tight text-primary sm:text-lg"
        >
          MARCHÉ CENTRAL
        </Link>
        <div className="flex flex-1 justify-center">
          <SearchBar />
        </div>
        <Link
          href="/profil"
          className="text-sm text-muted-foreground hover:text-foreground"
        >
          Mon compte
        </Link>
      </div>
    </header>
  );
}