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
};

export function AnnoncesInfiniteGrid({ initial, initialHasMore }: Props) {
  const [items, setItems] = useState<Annonce[]>(initial);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [loading, setLoading] = useState(false);
  
  const offsetRef = useRef(initial.length);
  const loadingRef = useRef(false);
  const sentinelRef = useRef<HTMLDivElement>(null);

  const chargerPlus = useCallback(async () => {
    // Garde 1 : Ne pas charger si déjà en cours ou plus de données
    if (loadingRef.current || !hasMore) return;
    
    loadingRef.current = true;
    setLoading(true);
    
    try {
      const res = await fetch(`/api/annonces?offset=${offsetRef.current}&limit=12`);
      if (res.ok) {
        const data = await res.json();
        const lot: Annonce[] = data.annonces ?? [];
        
        // Garde 2 : Si l'API renvoie un tableau vide, on arrête TOUT de suite
        if (lot.length === 0) {
          setHasMore(false);
          return;
        }

        // Sécurité : Filtrage des doublons pour éviter les erreurs React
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
      console.error("Erreur chargement infini:", error);
      setHasMore(false);
    } finally {
      setLoading(false);
      loadingRef.current = false;
    }
  }, [hasMore]);

  useEffect(() => {
    if (!hasMore) return;
    const node = sentinelRef.current;
    if (!node) return;
    
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          chargerPlus();
        }
      },
      { rootMargin: "400px" }
    );
    
    observer.observe(node);
    return () => observer.disconnect();
  }, [hasMore, chargerPlus]);

  return (
    <div>
      <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
        {Array.isArray(items) && items.map((a, index) => (
          <AnnonceCard key={`${a.id}-${index}`} annonce={a} />
        ))}
      </div>

      {hasMore ? (
        <div ref={sentinelRef} className="flex items-center justify-center gap-3 py-10">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          <span className="text-sm text-muted-foreground">
            {loading ? "Chargement des produits…" : "Continuez à faire défiler"}
          </span>
        </div>
      ) : (
        // Espace propre pour terminer la page sans message décourageant
        <div className="py-8" />
      )}
    </div>
  );
}