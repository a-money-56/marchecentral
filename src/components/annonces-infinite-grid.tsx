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
    if (loadingRef.current) return;
    loadingRef.current = true;
    setLoading(true);
    try {
      const res = await fetch(`/api/annonces?offset=${offsetRef.current}&limit=12`);
      if (res.ok) {
        const data = await res.json();
        const lot: Annonce[] = data.annonces ?? [];
        setItems((prev) => [...prev, ...lot]);
        offsetRef.current += lot.length;
        setHasMore(Boolean(data.hasMore));
      } else {
        setHasMore(false);
      }
    } catch {
      setHasMore(false);
    } finally {
      setLoading(false);
      loadingRef.current = false;
    }
  }, []);

  // CORRECTION 1 : Suppression de "items.length" dans les dépendances 
  // pour éviter que l'observateur ne se réinitialise à chaque nouveau chargement.
  useEffect(() => {
    if (!hasMore) return;
    const node = sentinelRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) chargerPlus();
      },
      { rootMargin: "400px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [hasMore, chargerPlus]);

  return (
    <div>
      <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
        {items.map((a) => (
          <AnnonceCard key={a.id} annonce={a} />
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
        // CORRECTION 2 : Suppression totale du message "Vous avez parcouru..."
        // On laisse juste un petit espace vide pour que la page ne se termine pas brutalement.
        <div className="py-4" />
      )}
    </div>
  );
}