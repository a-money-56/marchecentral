"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { Search, Zap, Hammer, Wrench, Car, Users, Building, Plug, Droplet, Wifi, Paintbrush, Scissors, Monitor, Loader2 } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import Image from "next/image";

const TEXTES_DYNAMIQUES = [
  { texte: "Disjoncteur modulaire", icône: Zap },
  { texte: "Câble électrique", icône: Plug },
  { texte: "Électricien qualifié", icône: Users },
  { texte: "Maçon qualifié", icône: Hammer },
  { texte: "Câbleur réseau", icône: Wifi },
  { texte: "Carreleur", icône: Scissors },
  { texte: "Peintre bâtiment", icône: Paintbrush },
  { texte: "Plomberie", icône: Droplet },
  { texte: "Location voiture", icône: Car },
  { texte: "Matériel BTP", icône: Building },
  { texte: "Outillage", icône: Wrench },
  { texte: "Groupe électrogène", icône: Zap },
  { texte: "Ordinateur portable", icône: Monitor },
];

type SearchResult = {
  id: string;
  nom_produit: string;
  prix_vente: number;
  photo_url: string | null;
  categorie: string;
};

export function SearchBarDynamic() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [indexActuel, setIndexActuel] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  
  // États pour la recherche progressive
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  
  const wrapperRef = useRef<HTMLDivElement>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    setQuery(searchParams.get("q") || "");
  }, [searchParams]);

  useEffect(() => {
    if (isFocused) return;
    const intervalle = setInterval(() => {
      setIsAnimating(true);
      setTimeout(() => {
        setIndexActuel((prev) => (prev + 1) % TEXTES_DYNAMIQUES.length);
        setIsAnimating(false);
      }, 300);
    }, 3000);
    return () => clearInterval(intervalle);
  }, [isFocused]);

  // Fermer le dropdown si on clique à l'extérieur
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Recherche débounce (attend 300ms après la dernière frappe)
  useEffect(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    if (query.trim().length < 2) {
      setResults([]);
      setShowDropdown(false);
      return;
    }

    setIsLoading(true);
    setShowDropdown(true);
    
    timeoutRef.current = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search-quick?q=${encodeURIComponent(query)}`);
        if (res.ok) {
          const data = await res.json();
          setResults(data.annonces || []);
        }
      } catch (error) {
        console.error("Erreur recherche:", error);
      } finally {
        setIsLoading(false);
      }
    }, 300);

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [query]);

  const handleSelect = (productId: string) => {
    setQuery("");
    setShowDropdown(false);
    router.push(`/produit/${productId}`);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      setShowDropdown(false);
      router.push(`/recherche?q=${encodeURIComponent(query)}`);
    }
  };

  const itemActuel = TEXTES_DYNAMIQUES[indexActuel];
  const IconeActuel = itemActuel.icône;

  return (
    <div className="relative flex w-full items-center" ref={wrapperRef}>
      <form onSubmit={handleSubmit} className="relative flex w-full items-center">
        {/* Zone dynamique (masquée si focus ou texte saisi) */}
        <div
          className={`absolute left-2.5 sm:left-4 flex items-center gap-1 sm:gap-1.5 pointer-events-none z-10 transition-all duration-300 ease-out ${
            isFocused || query.length > 0
              ? "opacity-0 -translate-y-2 pointer-events-none"
              : isAnimating
                ? "opacity-0 -translate-y-2"
                : "opacity-100 translate-y-0"
          }`}
        >
          <IconeActuel className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-white/70 shrink-0" />
          <span className="text-[11px] sm:text-sm font-normal text-white/70 whitespace-nowrap">
            {itemActuel.texte}
          </span>
        </div>

        {/* Input OVALE */}
        <input
          name="q"
          type="search"
          placeholder={isFocused || query.length > 0 ? "Rechercher..." : ""}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => {
            setIsFocused(true);
            if (query.trim().length >= 2) setShowDropdown(true);
          }}
          onBlur={() => setIsFocused(false)}
          className={`h-9 w-full rounded-full border-2 border-white/30 bg-white text-sm sm:text-[15px] text-slate-900 placeholder-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 focus:border-white touch-manipulation transition-all duration-300 ${
            isFocused || query.length > 0 ? "pl-3" : "pl-20 sm:pl-28 pr-10"
          }`}
          autoComplete="off"
        />

        {/* Bouton recherche */}
        <button
          type="submit"
          className="absolute right-1 top-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-full bg-red-600 text-white hover:bg-red-700 active:scale-95 transition-all touch-manipulation z-20"
          aria-label="Rechercher"
        >
          <Search className="h-3.5 w-3.5" />
        </button>
      </form>

      {/* Dropdown des résultats (Style Glotelho) */}
      {showDropdown && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-2xl border border-slate-200 z-[1000] max-h-[70vh] overflow-y-auto">
          {isLoading ? (
            <div className="p-4 text-center text-sm text-slate-500 flex items-center justify-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin text-primary" />
              <span>Recherche en cours...</span>
            </div>
          ) : results.length === 0 ? (
            <div className="p-4 text-center text-sm text-slate-500">
              {query.trim().length < 2 ? (
                <p>Tapez au moins 2 caractères pour rechercher...</p>
              ) : (
                <p>Aucun résultat trouvé pour "{query}"</p>
              )}
            </div>
          ) : (
            <div className="py-2">
              {results.map((product) => (
                <button
                  key={product.id}
                  onClick={() => handleSelect(product.id)}
                  className="w-full px-4 py-3 flex items-center gap-3 hover:bg-slate-50 transition-colors border-b border-slate-100 last:border-0 text-left"
                >
                  {/* Image produit */}
                  <div className="relative h-12 w-12 shrink-0 rounded-lg bg-slate-100 overflow-hidden border border-slate-200">
                    {product.photo_url ? (
                      <Image
                        src={product.photo_url}
                        alt={product.nom_produit}
                        fill
                        className="object-cover"
                      />
                    ) : (
                      <div className="h-full w-full flex items-center justify-center text-slate-400">
                        <Search className="h-5 w-5" />
                      </div>
                    )}
                  </div>

                  {/* Nom et catégorie */}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-900 truncate">
                      {product.nom_produit}
                    </p>
                    <p className="text-xs text-slate-500 truncate">
                      {product.categorie}
                    </p>
                  </div>

                  {/* Prix */}
                  <div className="text-right shrink-0">
                    <p className="text-sm font-bold text-primary">
                      {product.prix_vente.toLocaleString('fr-FR')} FCFA
                    </p>
                  </div>
                </button>
              ))}
              
              {/* Lien vers tous les résultats */}
              <div className="p-3 border-t border-slate-200 bg-slate-50 rounded-b-xl">
                <button
                  onClick={() => {
                    setShowDropdown(false);
                    router.push(`/recherche?q=${encodeURIComponent(query)}`);
                  }}
                  className="w-full text-center text-sm font-semibold text-primary hover:text-primary/80 transition-colors flex items-center justify-center gap-1"
                >
                  Voir tous les résultats <Search className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}