"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

type SuggestionProduit = {
  id: string;
  nom_produit: string;
  prix_vente: number;
  nom_public: string | null;
};

type SuggestionBoutique = {
  id: string;
  nom_public: string;
  adresse: string | null;
};

type Suggestions = {
  produits: SuggestionProduit[];
  categories: string[];
  boutiques: SuggestionBoutique[];
};

export function SearchBar() {
  const router = useRouter();
  const [value, setValue] = useState("");
  const [suggestions, setSuggestions] = useState<Suggestions>({
    produits: [],
    categories: [],
    boutiques: [],
  });
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const terme = value.trim();
    if (terme.length < 2) {
      setSuggestions({ produits: [], categories: [], boutiques: [] });
      setOpen(false);
      return;
    }

    const timer = setTimeout(() => {
      fetch(`/api/recherche/suggestions?q=${encodeURIComponent(terme)}`)
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data) {
            setSuggestions({
              produits: data.produits ?? [],
              categories: data.categories ?? [],
              boutiques: data.boutiques ?? [],
            });
            setOpen(
              (data.produits?.length ?? 0) > 0 ||
                (data.categories?.length ?? 0) > 0 ||
                (data.boutiques?.length ?? 0) > 0,
            );
          }
        })
        .catch(() => {});
    }, 300);

    return () => clearTimeout(timer);
  }, [value]);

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
    suggestions.produits.length > 0 ||
    suggestions.categories.length > 0 ||
    suggestions.boutiques.length > 0;

  return (
    <div ref={containerRef} className="relative w-full max-w-2xl">
      <form onSubmit={rechercher} className="flex gap-2">
        <input
          type="search"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onFocus={() => aDesSuggestions && setOpen(true)}
          placeholder="Rechercher un produit, une marque, une boutique…"
          className="h-10 w-full rounded-xl border border-input bg-background px-4 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
        />
        <button
          type="submit"
          className="h-10 shrink-0 rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground shadow-md hover:bg-primary/90"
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
        <div className="absolute left-0 right-0 top-12 z-20 overflow-hidden rounded-xl border border-border bg-card shadow-xl">
          {suggestions.boutiques.length > 0 && (
            <div className="border-b border-border py-1">
              <p className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-3 w-3"
                >
                  <path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7" />
                  <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
                  <path d="M2 7h20" />
                </svg>
                Boutiques
              </p>
              {suggestions.boutiques.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    setValue("");
                    router.push(`/boutique/${b.id}`);
                  }}
                  className="flex w-full items-center gap-3 px-3 py-2 text-left hover:bg-accent"
                >
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-sm font-bold text-primary">
                    {b.nom_public.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">
                      {b.nom_public}
                    </p>
                    {b.adresse && (
                      <p className="truncate text-xs text-muted-foreground">
                        {b.adresse}
                      </p>
                    )}
                  </div>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-4 w-4 shrink-0 text-muted-foreground"
                  >
                    <path d="m9 18 6-6-6-6" />
                  </svg>
                </button>
              ))}
            </div>
          )}

          {suggestions.categories.length > 0 && (
            <div className="border-b border-border py-1">
              <p className="px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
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
              <p className="px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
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
                  <div className="min-w-0 flex-1">
                    <span className="block truncate">{p.nom_produit}</span>
                    {p.nom_public && (
                      <span className="block truncate text-xs text-muted-foreground">
                        {p.nom_public}
                      </span>
                    )}
                  </div>
                  <span className="shrink-0 text-xs font-semibold text-primary">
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