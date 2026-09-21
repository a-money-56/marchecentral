"use client";

import { useState } from "react";
import Link from "next/link";
import { useCart } from "@/context/cart-context";
import { useLanguage } from "@/context/language-context";
import { Button } from "@/components/ui/button";
import { Minus, Plus, ShoppingCart, MessageCircle } from "lucide-react";

type ProductActionsProps = {
  annonce: {
    id: string;
    nom_produit: string;
    prix_vente: number;
    photo_url: string | null;
    boutique_nom: string;
  };
  negociateHref: string;
};

export function ProductActions({ annonce, negociateHref }: ProductActionsProps) {
  const { addItem, isOpen: isCartOpen } = useCart(); // <-- Lecture de isOpen
  const { lang, t } = useLanguage();
  const [quantity, setQuantity] = useState(1);

  const handleAddToCart = () => {
    const item = {
      id: annonce.id,
      nom_produit: annonce.nom_produit,
      prix_vente: annonce.prix_vente,
      photo_url: annonce.photo_url,
      boutique_nom: annonce.boutique_nom,
    };

    for (let i = 0; i < quantity; i++) {
      addItem(item);
    }
  };

  return (
    <div className="space-y-4">
      {/* Sélecteur de Quantité */}
      <div>
        <label className="text-xs font-semibold text-slate-500 uppercase mb-2 block">
          {lang === 'fr' ? "Quantité" : "Quantity"}
        </label>
        <div className="flex items-center gap-3">
          <button 
            type="button"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            className="h-9 w-9 rounded-md border border-slate-300 flex items-center justify-center hover:bg-slate-50 transition-colors active:scale-95"
          >
            <Minus className="h-4 w-4" />
          </button>
          <span className="w-12 text-center font-semibold text-slate-900">{quantity}</span>
          <button 
            type="button"
            onClick={() => setQuantity((q) => q + 1)}
            className="h-9 w-9 rounded-md border border-slate-300 flex items-center justify-center hover:bg-slate-50 transition-colors active:scale-95"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Actions Desktop (Masquées sur mobile) */}
      <div className="hidden md:flex flex-col gap-3 pt-2">
        <Link href={negociateHref} className="w-full">
          <Button size="lg" className="w-full bg-primary hover:bg-primary/90 text-base font-bold h-12 transition-all">
            <MessageCircle className="h-5 w-5 mr-2" />
            {t.product.negotiate}
          </Button>
        </Link>
        <div className="flex gap-3">
          <Button 
            variant="outline" 
            className="flex-1 h-11 border-slate-300 hover:bg-slate-50 transition-all active:scale-[0.98]"
            onClick={handleAddToCart}
          >
            <ShoppingCart className="h-4 w-4 mr-2" />
            {lang === 'fr' ? "Ajouter au panier" : "Add to cart"}
          </Button>
          <Link href={negociateHref} className="flex-1">
            <Button className="w-full h-11 bg-amber-500 hover:bg-amber-600 text-white font-bold transition-all active:scale-[0.98]">
              {lang === 'fr' ? "Passer la commande" : "Order now"}
            </Button>
          </Link>
        </div>
      </div>

      {/* BARRE D'ACTION FIXE MOBILE 
          - z-[10000] pour passer au-dessus du bandeau WhatsApp (z-[9999])
          - Masquée automatiquement quand le panier est ouvert (isCartOpen)
      */}
      {!isCartOpen && (
        <div className="fixed bottom-0 left-0 right-0 z-[10000] border-t border-slate-200 bg-white p-3 md:hidden shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)]">
          <div className="mx-auto flex max-w-7xl gap-2">
            <Link href={negociateHref} className="flex-1">
              <Button variant="outline" className="w-full h-11 border-slate-300 text-slate-700 hover:bg-slate-50 transition-all active:scale-[0.98]">
                <MessageCircle className="h-4 w-4 mr-1.5" />
                {lang === 'fr' ? "Discuter" : "Chat"}
              </Button>
            </Link>
            <Button 
              variant="outline" 
              className="flex-1 h-11 border-slate-300 text-slate-700 hover:bg-slate-50 transition-all active:scale-[0.98]"
              onClick={handleAddToCart}
            >
              <ShoppingCart className="h-4 w-4 mr-1.5" />
              {lang === 'fr' ? "Panier" : "Cart"}
            </Button>
            <Link href={negociateHref} className="flex-[1.5]">
              <Button className="w-full h-11 bg-amber-500 hover:bg-amber-600 text-white font-bold shadow-sm transition-all active:scale-[0.98]">
                {lang === 'fr' ? "Commander" : "Order"}
              </Button>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}