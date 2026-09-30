"use client";

import { useCallback, useEffect, useRef, useState } from "react";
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
  initial: Annonce[];
  initialHasMore: boolean;
  total: number;
  searchParams: {
    q?: string;
    categorie?: string;
    prix_min?: string;
    prix_max?: string;
    tri?: string;
  };
  termeRecherche: string;
};

export function SearchInfiniteGrid({ initial, initialHasMore, total, searchParams, termeRecherche }: Props) {
  const [items, setItems] = useState<Annonce[]>(initial);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [loading, setLoading] = useState(false);
  
  const offsetRef = useRef(initial.length);
  const loadingRef = useRef(false);
  const sentinelRef = useRef<HTMLDivElement>(null);

  const chargerPlus = useCallback(async () => {
    if (loadingRef.current || !hasMore) return;
    loadingRef.current = true;
    setLoading(true);
    
    try {
      const params = new URLSearchParams({
        offset: offsetRef.current.toString(),
        limit: "24",
      });
      if (searchParams.q) params.set("q", searchParams.q);
      if (searchParams.categorie && searchParams.categorie !== "toutes") params.set("categorie", searchParams.categorie);
      if (searchParams.prix_min) params.set("prix_min", searchParams.prix_min);
      if (searchParams.prix_max) params.set("prix_max", searchParams.prix_max);
      if (searchParams.tri) params.set("tri", searchParams.tri);

      const res = await fetch(`/api/annonces?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        const lot: Annonce[] = data.annonces ?? [];
        
        if (lot.length === 0) {
          setHasMore(false);
          return;
        }

        setItems((prev) => {
          const existingIds = new Set(prev.map(item => item.id));
          const newItems = lot.filter(item => !existingIds.has(item.id));
          return [...prev, ...newItems];
        });
        
        offsetRef.current += lot.length;
        setHasMore(Boolean(data.hasMore));
      } else {
        setHasMore(false);
      }
    } catch (error) {
      console.error("Erreur chargement infini recherche:", error);
      setHasMore(false);
    } finally {
      setLoading(false);
      loadingRef.current = false;
    }
  }, [hasMore, searchParams]);

  useEffect(() => {
    if (!hasMore) return;
    const node = sentinelRef.current;
    if (!node) return;
    
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) chargerPlus();
      },
      { rootMargin: "400px" }
    );
    
    observer.observe(node);
    return () => observer.disconnect();
  }, [hasMore, chargerPlus]);

  return (
    <div>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
        {Array.isArray(items) && items.map((a, index) => (
          <AnnonceCard key={`${a.id}-${index}`} annonce={a} termeRecherche={termeRecherche} />
        ))}
      </div>

      {hasMore ? (
        <div ref={sentinelRef} className="flex flex-col items-center justify-center gap-3 py-10">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          <span className="text-sm text-muted-foreground">
            {loading ? "Chargement des produits…" : "Continuez à faire défiler"}
          </span>
        </div>
      ) : (
        <div className="py-8 text-center">
          <p className="text-sm font-semibold text-primary">
            Voir tous les {total} résultats
          </p>
        </div>
      )}
    </div>
  );
}