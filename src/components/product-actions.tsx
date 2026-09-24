"use client";

import { useState } from "react";
import Link from "next/link";
import { useLanguage } from "@/context/language-context";
import { Button } from "@/components/ui/button";
import { Minus, Plus, MessageCircle, ShoppingCart, Phone } from "lucide-react";
import { ModalPaiementDirect } from "@/components/modal-paiement-direct";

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
  const { lang, t } = useLanguage();
  const [quantity, setQuantity] = useState(1);
  const [isPaiementOpen, setIsPaiementOpen] = useState(false);

  // Numéro WhatsApp De-Lect et message pré-rempli
  const whatsappNumber = "237690874086";
  const montantTotal = annonce.prix_vente * quantity;
  const whatsappMessage = encodeURIComponent(
    `Bonjour, je souhaite passer commande pour :\nProduit : ${annonce.nom_produit}\nQuantité : ${quantity}\nPrix total estimé : ${montantTotal.toLocaleString("fr-FR")} FCFA.\nMerci de me recontacter.`
  );
  const whatsappHref = `https://wa.me/${whatsappNumber}?text=${whatsappMessage}`;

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

      {/* ==========================================
          ACTIONS DESKTOP (Masquées sur mobile)
          Ordre : ACHETER (gros, rouge) en haut
                  NÉGOCIER + COMMANDER côte à côte en bas
      ========================================== */}
      <div className="hidden md:flex flex-col gap-3 pt-2">
        {/* 1. ACHETER ➔ Modal Paiement CinetPay (GROS, ROUGE, EN HAUT) */}
        <Button
          size="lg"
          className="w-full bg-red-600 hover:bg-red-700 text-white text-base font-bold h-14 transition-all shadow-md hover:shadow-lg active:scale-[0.98]"
          onClick={() => setIsPaiementOpen(true)}
        >
          {lang === 'fr' ? "Acheter" : "Buy"}
        </Button>
        
        <div className="flex gap-3">
          {/* 2. NÉGOCIER ➔ Chat Agent IA */}
          <Link href={negociateHref} className="flex-1">
            <Button variant="outline" className="w-full h-11 border-slate-300 hover:bg-slate-50 transition-all active:scale-[0.98]">
              <MessageCircle className="h-4 w-4 mr-2" />
              {t.product.negotiate}
            </Button>
          </Link>
          
          {/* 3. PASSER LA COMMANDE ➔ WhatsApp */}
          <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="flex-1">
            <Button className="w-full h-11 bg-green-600 hover:bg-green-700 text-white font-bold transition-all active:scale-[0.98]">
              <Phone className="h-4 w-4 mr-2" />
              {lang === 'fr' ? "Passer la commande" : "Order now"}
            </Button>
          </a>
        </div>
      </div>

      {/* ==========================================
          BARRE D'ACTION FIXE MOBILE
          Ordre : DISCUTER | ACHETER (centre) | COMMANDER
      ========================================== */}
      <div className="fixed bottom-0 left-0 right-0 z-[10000] border-t border-slate-200 bg-white p-3 md:hidden shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)]">
        <div className="mx-auto flex max-w-7xl gap-2">
          {/* 1. DISCUTER ➔ Chat Agent IA */}
          <Link href={negociateHref} className="flex-1">
            <Button variant="outline" className="w-full h-11 border-slate-300 text-slate-700 hover:bg-slate-50 transition-all active:scale-[0.98]">
              <MessageCircle className="h-4 w-4 mr-1.5" />
              {lang === 'fr' ? "Discuter" : "Chat"}
            </Button>
          </Link>
          
          {/* 2. ACHETER  Modal Paiement (AU CENTRE, ROUGE) */}
          <Button
            className="flex-1 h-11 bg-red-600 hover:bg-red-700 text-white font-bold shadow-sm transition-all active:scale-[0.98]"
            onClick={() => setIsPaiementOpen(true)}
          >
            <ShoppingCart className="h-4 w-4 mr-1.5" />
            {lang === 'fr' ? "Acheter" : "Buy"}
          </Button>
          
          {/* 3. COMMANDER ➔ WhatsApp */}
          <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="flex-1">
            <Button className="w-full h-11 bg-green-600 hover:bg-green-700 text-white font-bold shadow-sm transition-all active:scale-[0.98]">
              <Phone className="h-4 w-4 mr-1.5" />
              {lang === 'fr' ? "Commander" : "Order"}
            </Button>
          </a>
        </div>
      </div>

      {/* MODAL DE PAIEMENT DIRECT */}
      <ModalPaiementDirect 
        isOpen={isPaiementOpen} 
        onClose={() => setIsPaiementOpen(false)} 
        annonce={annonce} 
        quantite={quantity} 
      />
    </div>
  );
}