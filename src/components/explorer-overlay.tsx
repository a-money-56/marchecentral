"use client";

import { useEffect, useRef, useState } from "react";
import { X, Search, AlertCircle } from "lucide-react";
import { AnnonceCard } from "@/components/annonce-card";

type BoutiqueInfo = { nom_public: string | null; adresse: string | null };
type Annonce = {
  id: string;
  nom_produit: string;
  marque: string | null;
  photo_url: string | null;
  photos?: string[] | string | null;
  categorie: string;
  prix_vente: number;
  boutiques: BoutiqueInfo[] | BoutiqueInfo | null;
};

type Props = {
  onClose: () => void;
};

function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export function ExplorerOverlay({ onClose }: Props) {
  const [items, setItems] = useState<Annonce[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [error, setError] = useState<string | null>(null); // NOUVEAU : état d'erreur
  
  const offsetRef = useRef(0);
  const loadingRef = useRef(false);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const isInitialMount = useRef(true);

  const fetchAnnonces = async (currentOffset: number, currentSearch: string) => {
    if (loadingRef.current) return;
    loadingRef.current = true;
    setLoading(true);
    setError(null); // Reset erreur
    
    try {
      const params = new URLSearchParams({
        offset: currentOffset.toString(),
        limit: "12",
      });
      if (currentSearch) params.set("q", currentSearch);

      const url = `/api/explorer?${params.toString()}`;
      console.log("🔍 Fetch explorer:", url); // LOG pour debug
      
      const res = await fetch(url);
      console.log(" Response status:", res.status); // LOG pour debug
      
      if (!res.ok) {
        const errorText = await res.text();
        console.error(" Erreur API:", errorText);
        setError(`Erreur API ${res.status}: ${errorText}`);
        setHasMore(false);
        return;
      }
      
      const data = await res.json();
      console.log("✅ Données reçues:", data); // LOG pour debug
      
      if (data.error) {
        console.error("❌ Erreur dans data:", data.error);
        setError(data.error);
        setHasMore(false);
        return;
      }
      
      let lot: Annonce[] = data.annonces ?? [];
      console.log(`📦 ${lot.length} annonces reçues`);
      
      // Mélange aléatoire uniquement au premier chargement sans recherche
      if (currentOffset === 0 && !currentSearch) {
        lot = shuffleArray(lot);
      }

      // Filtrage des doublons
      setItems((prev) => {
        const existingIds = new Set(prev.map(item => item.id));
        const newItems = lot.filter(item => !existingIds.has(item.id));
        return [...prev, ...newItems];
      });
      
      offsetRef.current += lot.length;
      setHasMore(Boolean(data.hasMore));
    } catch (err) {
      console.error("💥 Erreur critique:", err);
      setError(`Erreur critique: ${err instanceof Error ? err.message : String(err)}`);
      setHasMore(false);
    } finally {
      setLoading(false);
      loadingRef.current = false;
    }
  };

  // 1. Debounce pour la recherche (300ms)
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  // 2. Chargement initial garanti au montage du composant
  useEffect(() => {
    fetchAnnonces(0, "");
  }, []);

  // 3. Rechargement quand la recherche change
  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }
    setItems([]);
    offsetRef.current = 0;
    setHasMore(true);
    loadingRef.current = false;
    fetchAnnonces(0, debouncedSearch);
  }, [debouncedSearch]);

  // 4. Observateur pour le scroll infini
  useEffect(() => {
    if (!hasMore) return;
    const node = sentinelRef.current;
    if (!node) return;
    
    const observer = new IntersectionObserver(
      (entries) => { 
        if (entries[0].isIntersecting) {
          fetchAnnonces(offsetRef.current, debouncedSearch);
        } 
      },
      { rootMargin: "400px" }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [hasMore, debouncedSearch]);

  return (
    <div className="fixed inset-0 z-[100002] bg-white flex flex-col animate-in fade-in duration-300">
      {/* Header : Recherche + Fermeture */}
      <div className="sticky top-0 z-10 bg-white/95 backdrop-blur-sm border-b border-slate-100 px-4 py-3 flex items-center gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher un produit, une marque..."
            className="w-full h-10 pl-10 pr-4 rounded-full bg-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
          />
        </div>
        <button
          onClick={onClose}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200 transition-colors"
          aria-label="Fermer"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Contenu : Grille de produits */}
      <div className="flex-1 overflow-y-auto px-4 py-6">
        {/* NOUVEAU : Affichage de l'erreur pour diagnostic */}
        {error && (
          <div className="mb-4 p-4 rounded-lg bg-red-50 border border-red-200">
            <div className="flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-red-900">Erreur de chargement</p>
                <p className="text-xs text-red-700 mt-1 break-all">{error}</p>
              </div>
            </div>
          </div>
        )}

        {items.length === 0 && !loading && !error ? (
          <div className="flex flex-col items-center justify-center h-64 text-slate-400">
            <Search className="h-12 w-12 mb-4 opacity-20" />
            <p className="text-sm">Aucun produit trouvé.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4 max-w-7xl mx-auto">
            {Array.isArray(items) && items.map((a, index) => (
              <AnnonceCard key={`${a.id}-${index}`} annonce={a} />
            ))}
          </div>
        )}

        {hasMore && !error && (
          <div ref={sentinelRef} className="flex items-center justify-center gap-3 py-10">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            <span className="text-sm text-slate-500">Chargement...</span>
          </div>
        )}
      </div>
    </div>
  );
}