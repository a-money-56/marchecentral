"use client";

import Link from "next/link";
import Image from "next/image"; // <-- IMPORT DU COMPOSANT OPTIMISÉ NEXT.JS
import { useCart } from "@/context/cart-context";
import { useLanguage } from "@/context/language-context";
import { Heart, Camera, Star, MapPin } from "lucide-react";

type BoutiqueInfo = { nom_public: string | null; adresse: string | null };

type Annonce = {
  id: string;
  nom_produit: string;
  marque: string | null;
  photo_url: string | null;
  categorie: string;
  prix_vente: number;
  boutiques: BoutiqueInfo[] | BoutiqueInfo | null;
};

type Props = {
  annonce: Annonce;
  termeRecherche?: string | null;
};

export function AnnonceCard({ annonce, termeRecherche }: Props) {
  const { items, addItem, removeItem } = useCart();
  const { t, lang } = useLanguage();
  const isInCart = items.some((i) => i.id === annonce.id);

  const hrefNegocier = termeRecherche
    ? `/negocier/${annonce.id}?q=${encodeURIComponent(termeRecherche)}`
    : `/negocier/${annonce.id}`;

  const boutique = Array.isArray(annonce.boutiques) ? annonce.boutiques[0] : annonce.boutiques;
  const nomBoutique = boutique?.nom_public ?? "Boutique partenaire";
  const adresseBoutique = boutique?.adresse ?? null;

  const handleToggleCart = (e: React.MouseEvent) => {
    e.preventDefault();
    if (isInCart) {
      removeItem(annonce.id);
    } else {
      addItem({
        id: annonce.id,
        nom_produit: annonce.nom_produit,
        prix_vente: annonce.prix_vente,
        photo_url: annonce.photo_url,
        boutique_nom: nomBoutique,
      });
    }
  };

  return (
    <div className="group flex flex-col h-full overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md">
      
      {/* Zone Image (Format carré) */}
      <Link href={`/produit/${annonce.id}`} className="relative block aspect-square w-full overflow-hidden bg-slate-100">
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

        {/* INDICATEUR GALERIE */}
        <div className="absolute top-1.5 left-1.5 flex items-center gap-0.5 rounded-full bg-black/60 px-1.5 py-0.5 text-[9px] font-medium text-white backdrop-blur-sm z-10">
          <Camera className="h-2.5 w-2.5" /> 1
        </div>

        {/* BOUTON FAVORIS */}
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
      </Link>

      {/* Contenu — hauteurs FIXES pour alignement parfait mobile/desktop */}
      <div className="flex flex-1 flex-col p-2.5 sm:p-3">
        
        {/* RANGÉE 1 : Titre */}
        <Link 
          href={`/produit/${annonce.id}`} 
          className="line-clamp-2 block h-[2.5rem] text-xs sm:text-sm font-medium text-slate-900 hover:text-primary transition-colors leading-tight"
        >
          {annonce.nom_produit}
        </Link>
        
        {/* RANGÉE 2 : Marque */}
        <div className="h-[0.875rem] mt-1">
          {annonce.marque && (
            <p className="text-[10px] sm:text-[11px] text-slate-500 truncate">
              {annonce.marque}
            </p>
          )}
        </div>

        {/* RANGÉE 3 : Étoiles */}
        <div className="h-[0.875rem] mt-1.5 flex items-center gap-0.5">
          <div className="flex text-slate-300">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className="h-2.5 w-2.5 sm:h-3 sm:w-3 fill-current" />
            ))}
          </div>
          <span className="text-[9px] sm:text-[10px] text-slate-400">(0)</span>
        </div>

        {/* RANGÉE 4 : Prix */}
        <div className="h-[1.5rem] mt-1.5 flex items-center">
          <p className="text-sm sm:text-base font-bold text-primary leading-none">
            {annonce.prix_vente.toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-US')} 
            <span className="ml-0.5 text-[10px] sm:text-xs font-normal text-slate-500">FCFA</span>
          </p>
        </div>

        {/* Séparateur */}
        <div className="mt-auto pt-1.5 border-t border-slate-100">
          {/* RANGÉE 5 : Nom boutique */}
          <div className="h-[0.875rem]">
            <p className="truncate text-[10px] sm:text-xs font-medium text-slate-700">{nomBoutique}</p>
          </div>
          
          {/* RANGÉE 6 : Adresse */}
          <div className="h-[0.75rem] mt-0.5">
            {adresseBoutique && (
              <p className="flex items-center gap-0.5 truncate text-[9px] sm:text-[10px] text-slate-400">
                <MapPin className="h-2.5 w-2.5 shrink-0" /> 
                <span className="truncate">{adresseBoutique}</span>
              </p>
            )}
          </div>
        </div>

        {/* RANGÉE 7 : Bouton Négocier */}
        <Link 
          href={hrefNegocier} 
          className="mt-2 w-full h-[1.75rem] flex items-center justify-center rounded-md border border-primary/20 bg-primary/5 px-2 text-[10px] sm:text-xs font-semibold text-primary transition-all hover:bg-primary hover:text-white active:scale-[0.98] touch-manipulation"
        >
          {t.product.negotiate}
        </Link>
      </div>
    </div>
  );
}