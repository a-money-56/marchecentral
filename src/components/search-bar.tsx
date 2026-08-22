"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

type SuggestionProduit = {
  id: string;
  nom_produit: string;
  prix_vente: number;
  nom_public: string | null;
};

type Suggestions = {
  produits: SuggestionProduit[];
  categories: string[];
};

export function SearchBar() {
  const router = useRouter();
  const [value, setValue] = useState("");
  const [suggestions, setSuggestions] = useState<Suggestions>({
    produits: [],
    categories: [],
  });
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Debounce 300 ms puis fetch des suggestions
  useEffect(() => {
    const terme = value.trim();
    if (terme.length < 2) {
      setSuggestions({ produits: [], categories: [] });
      setOpen(false);
      return;
    }

    const timer = setTimeout(() => {
      fetch(`/api/recherche/suggestions?q=${encodeURIComponent(terme)}`)
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data) {
            setSuggestions(data);
            setOpen(data.produits.length > 0 || data.categories.length > 0);
          }
        })
        .catch(() => {
          // Erreur réseau : ne bloque pas la recherche manuelle
        });
    }, 300);

    return () => clearTimeout(timer);
  }, [value]);

  // Fermer le dropdown au clic extérieur
  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  function rechercher(e?: React.FormEvent) {
    e?.preventDefault();
    setOpen(false);
    const terme = value.trim();
    if (terme) router.push(`/recherche?q=${encodeURIComponent(terme)}`);
  }

  const aDesSuggestions =
    suggestions.produits.length > 0 || suggestions.categories.length > 0;

  return (
<div ref={containerRef} className="relative w-full max-w-2xl">
      <form onSubmit={rechercher} className="flex gap-2">
        <input
          type="search"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onFocus={() => aDesSuggestions && setOpen(true)}
          placeholder="Rechercher un produit, une marque…"
          className="h-10 w-full rounded-xl border border-input/50 bg-background/50 px-4 text-sm shadow-sm backdrop-blur-sm transition-all focus-visible:border-primary focus-visible:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20"
        />
        <button
          type="submit"
          className="h-10 shrink-0 rounded-xl bg-gradient-to-r from-primary to-primary/90 px-5 text-sm font-semibold text-primary-foreground shadow-lg transition-all hover:shadow-xl hover:scale-105"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-4 w-4 md:hidden"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <span className="hidden md:inline">Rechercher</span>
        </button>
      </form>

      {open && aDesSuggestions && (
        <div className="absolute left-0 right-0 top-11 z-20 overflow-hidden rounded-md border border-border bg-card shadow-lg">
          {suggestions.categories.length > 0 && (
            <div className="border-b border-border py-1">
              <p className="px-3 py-1 text-xs uppercase tracking-wide text-muted-foreground">
                Catégories
              </p>
              {suggestions.categories.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    setValue("");
                    router.push(`/recherche?categorie=${encodeURIComponent(c)}`);
                  }}
                  className="block w-full px-3 py-2 text-left text-sm hover:bg-accent"
                >
                  {c}
                </button>
              ))}
            </div>
          )}

          {suggestions.produits.length > 0 && (
            <div className="py-1">
              <p className="px-3 py-1 text-xs uppercase tracking-wide text-muted-foreground">
                Produits
              </p>
              {suggestions.produits.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    setValue("");
                    router.push(`/produit/${p.id}`);
                  }}
                  className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm hover:bg-accent"
                >
                  <span className="truncate">{p.nom_produit}</span>
                  <span className="shrink-0 text-xs text-muted-foreground">
                    {p.prix_vente.toLocaleString("fr-FR")} FCFA
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}