"use client";

import { useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { useState, useEffect } from "react";

type Props = {
  placeholder?: string;
};

export function SearchBar({ placeholder = "Produit, marque, boutique..." }: Props) {
  const searchParams = useSearchParams();
  const [query, setQuery] = useState("");

  useEffect(() => {
    setQuery(searchParams.get("q") || "");
  }, [searchParams]);

  return (
    <form action="/recherche" method="GET" className="relative flex w-full items-center">
      <input
        name="q"
        type="search"
        placeholder={placeholder}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className="h-10 w-full rounded-l-lg border border-r-0 border-input bg-background px-4 text-[16px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring touch-manipulation"
      />
      <button type="submit" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-r-lg bg-primary text-primary-foreground hover:bg-primary/90 active:opacity-80 transition-all touch-manipulation" aria-label="Rechercher">
        <Search className="h-4 w-4" />
      </button>
    </form>
  );
}