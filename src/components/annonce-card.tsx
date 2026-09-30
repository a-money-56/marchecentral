"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { useCart } from "@/context/cart-context";
import { useLanguage } from "@/context/language-context";
import { Heart, Camera, Star, MapPin } from "lucide-react";

// Composant pour surligner les mots-clés style Glotelho
function HighlightedText({ text, term }: { text: string; term: string }) {
  if (!term) return <>{text}</>;
  const words = term.split(/\s+/).filter(w => w.length > 0);
  let parts: (string | JSX.Element)[] = [text];
  
  words.forEach(word => {
    const regex = new RegExp(`(${word})`, 'gi');
    parts = parts.flatMap(part => {
      if (typeof part === 'string') {
        return part.split(regex).map((str, i) => 
          regex.test(str) ? <mark key={i} className="bg-yellow-200 text-black px-0.5 rounded font-medium">{str}</mark> : str
        );
      }
      return part;
    });
  });
  return <>{parts}</>;
}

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
  annonce: Annonce;
  termeRecherche?: string | null;
};

export function AnnonceCard({ annonce, termeRecherche }: Props) {
  const router = useRouter();
  const { items, addItem, removeItem } = useCart();
  const { t, lang } = useLanguage();
  const isInCart = items.some((i) => i.id === annonce.id);

  const [isFlying, setIsFlying] = useState(false);
  const [startPos, setStartPos] = useState({ x: 0, y: 0 });
  const btnRef = useRef<HTMLButtonElement>(null);

  const boutique = Array.isArray(annonce.boutiques) ? annonce.boutiques[0] : annonce.boutiques;
  const nomBoutique = boutique?.nom_public ?? "Boutique partenaire";
  const adresseBoutique = boutique?.adresse ?? null;

  // Calcul robuste du nombre de photos
  let photoCount = 0;
  if (Array.isArray(annonce.photos)) {
    photoCount = annonce.photos.length;
  } else if (typeof annonce.photos === 'string') {
    try {
      const parsed = JSON.parse(annonce.photos);
      if (Array.isArray(parsed)) photoCount = parsed.length;
    } catch (e) { /* Ignore parsing errors */ }
  }
  if (photoCount === 0 && annonce.photo_url) photoCount = 1;

  // Troncature de l'adresse (1er mot seulement)
  const shortAddress = adresseBoutique ? adresseBoutique.split(/[\s,]+/)[0] : null;

  const handleToggleCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isInCart) {
      removeItem(annonce.id);
    } else {
      addItem({
        id: annonce.id,
        nom_produit: annonce.nom_produit,
        prix_vente: annonce.prix_vente,
        photo_url: annonce.photo_url,
        boutique_nom: nomBoutique,
      }, true);
    }
  };

  const handleBuy = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isFlying || !btnRef.current) return;

    const rect = btnRef.current.getBoundingClientRect();
    setStartPos({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
    setIsFlying(true);

    addItem({
      id: annonce.id,
      nom_produit: annonce.nom_produit,
      prix_vente: annonce.prix_vente,
      photo_url: annonce.photo_url,
      boutique_nom: nomBoutique,
    }, false);

    setTimeout(() => {
      setIsFlying(false);
      router.push(`/produit/${annonce.id}`);
    }, 250);
  };

  const handleCardClick = () => {
    router.push(`/produit/${annonce.id}`);
  };

  return (
    <div
      onClick={handleCardClick}
      className="group flex flex-col h-full overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md relative cursor-pointer"
    >
      {isFlying && annonce.photo_url && (
        <div
          className="fixed z-[9999] rounded-full overflow-hidden border-2 border-primary bg-white shadow-2xl pointer-events-none"
          style={{
            left: `${startPos.x}px`,
            top: `${startPos.y}px`,
            width: '32px',
            height: '32px',
            transition: 'all 0.25s ease-in',
            ...(isFlying ? {
              left: 'calc(100vw - 60px)',
              top: '20px',
              width: '12px',
              height: '12px',
              opacity: 0,
            } : {})
          }}
        >
          <Image src={annonce.photo_url} alt="flying" fill className="object-cover" />
        </div>
      )}

      <div className="relative block aspect-square w-full overflow-hidden bg-slate-100">
        {annonce.photo_url ? (
          <Image
            src={annonce.photo_url}
            alt={annonce.nom_produit}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center p-2 text-center text-[10px] text-slate-400">
            {annonce.nom_produit}
          </div>
        )}

        <div className="absolute top-1.5 left-1.5 flex items-center gap-0.5 rounded-full bg-black/60 px-1.5 py-0.5 text-[9px] font-medium text-white backdrop-blur-sm z-10">
          <Camera className="h-2.5 w-2.5" /> {photoCount}
        </div>

        <button
          onClick={handleToggleCart}
          className={`absolute top-1.5 right-1.5 z-10 flex h-7 w-7 items-center justify-center rounded-full shadow-sm transition-all active:scale-90 touch-manipulation ${
            isInCart
              ? "bg-red-500 text-white hover:bg-red-600"
              : "bg-white/90 text-slate-600 hover:bg-white hover:text-red-500"
          }`}
          aria-label={isInCart ? t.product.removeFromCart : t.product.addToCart}
        >
          <Heart className={`h-3.5 w-3.5 ${isInCart ? "fill-current" : ""}`} />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-2.5 sm:p-3">
        {/* MODIFICATION ICI : Application du surlignage sur le titre */}
        <div className="line-clamp-2 block h-[2.5rem] text-xs sm:text-sm font-medium text-slate-900 leading-tight group-hover:text-primary transition-colors">
          <HighlightedText text={annonce.nom_produit} term={termeRecherche || ""} />
        </div>

        <div className="h-[0.875rem] mt-1">
          {annonce.marque && (
            <p className="text-[10px] sm:text-[11px] text-slate-500 truncate">
              {annonce.marque}
            </p>
          )}
        </div>

        <div className="h-[0.875rem] mt-1.5 flex items-center gap-0.5">
          <div className="flex text-slate-300">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className="h-2.5 w-2.5 sm:h-3 sm:w-3 fill-current" />
            ))}
          </div>
          <span className="text-[9px] sm:text-[10px] text-slate-400">(0)</span>
        </div>

        <div className="h-[1.5rem] mt-1.5 flex items-center">
          <p className="text-sm sm:text-base font-bold text-primary leading-none">
            {annonce.prix_vente.toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-US')}
            <span className="ml-0.5 text-[10px] sm:text-xs font-normal text-slate-500">FCFA</span>
          </p>
        </div>

        <div className="mt-auto pt-1.5 border-t border-slate-100">
          <div className="h-[0.875rem]">
            <p className="truncate text-[10px] sm:text-xs font-medium text-slate-700">{nomBoutique}</p>
          </div>

          <div className="h-[0.75rem] mt-0.5">
            {shortAddress && (
              <p className="flex items-center gap-0.5 truncate text-[9px] sm:text-[10px] text-slate-400">
                <MapPin className="h-2.5 w-2.5 shrink-0" />
                <span className="truncate">{shortAddress}</span>
              </p>
            )}
          </div>
        </div>

        <button
          ref={btnRef}
          onClick={handleBuy}
          disabled={isFlying}
          className={`mt-2 w-full h-[1.75rem] flex items-center justify-center rounded-md px-2 text-[10px] sm:text-xs font-semibold transition-all active:scale-[0.98] touch-manipulation ${
            isFlying
              ? "bg-emerald-500 text-white cursor-wait"
              : "bg-primary text-white hover:bg-primary/90 shadow-sm hover:shadow"
          }`}
        >
          {isFlying ? "✓" : (lang === 'fr' ? "Acheter" : "Buy")}
        </button>
      </div>
    </div>
  );
}