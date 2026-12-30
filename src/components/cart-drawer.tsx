"use client";

import { useCart } from "@/context/cart-context";
import { useLanguage } from "@/context/language-context";
import { X, Trash2, ShoppingCart, MessageCircle } from "lucide-react";
import Image from "next/image";

export function CartDrawer() {
  const { items, removeItem, clearCart, total, isOpen, setIsOpen } = useCart();
  const { t, lang } = useLanguage();

  if (!isOpen) return null;

  const formatWhatsAppMessage = () => {
    let message = t.cart.whatsappMessageIntro || "Bonjour Marché Central, je souhaite commander les articles suivants :\n\n";
    items.forEach((item, index) => {
      message += `${index + 1}. ${item.nom_produit} - ${item.prix_vente.toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-US')} FCFA\n`;
    });
    message += `\nTotal estimé : ${total.toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-US')} FCFA\n\nMerci de me recontacter pour finaliser la commande.`;
    return encodeURIComponent(message);
  };

  const whatsappUrl = `https://wa.me/237690874086?text=${formatWhatsAppMessage()}`;

  return (
    <>
      {/* MODIFICATION ICI : Style inline zIndex 99999 infaillible */}
      <div 
        className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity" 
        style={{ zIndex: 99999 }}
        onClick={() => setIsOpen(false)} 
      />
      
      {/* MODIFICATION ICI : Style inline zIndex 99999 infaillible */}
      <div 
        className="fixed right-0 top-0 h-full w-full max-w-md bg-background shadow-2xl flex flex-col animate-in slide-in-from-right duration-300" 
        style={{ zIndex: 99999 }}
      >
        <div className="flex items-center justify-between border-b border-border px-6 py-4 bg-card">
          <div className="flex items-center gap-2">
            <ShoppingCart className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-bold">{t.cart.title || "Mon Panier"} ({items.length})</h2>
          </div>
          <button onClick={() => setIsOpen(false)} className="rounded-full p-2 hover:bg-muted transition-colors active:scale-95 touch-manipulation" aria-label="Fermer">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground">
              <ShoppingCart className="h-12 w-12 mb-4 opacity-20" />
              <p className="text-lg font-medium">{t.cart.emptyTitle || "Votre panier est vide"}</p>
              <p className="text-sm mt-1">{t.cart.emptySubtitle || "Ajoutez des produits pour commencer"}</p>
            </div>
          ) : (
            items.map((item) => (
              <div key={item.id} className="flex gap-4 border-b border-border/50 pb-4">
                <div className="relative h-20 w-20 shrink-0 rounded-lg bg-muted overflow-hidden border border-border">
                  {item.photo_url ? (
                    <Image 
                      src={item.photo_url} 
                      alt={item.nom_produit} 
                      fill 
                      sizes="80px" 
                      className="object-cover" 
                    />
                  ) : (
                    <div className="h-full w-full flex items-center justify-center text-muted-foreground/30 text-2xl"></div>
                  )}
                </div>
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <h3 className="font-semibold text-sm truncate">{item.nom_produit}</h3>
                    <p className="text-xs text-muted-foreground truncate">{item.boutique_nom || "Marché Central"}</p>
                  </div>
                  <p className="text-primary font-bold text-sm">{item.prix_vente.toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-US')} FCFA</p>
                </div>
                <button onClick={() => removeItem(item.id)} className="shrink-0 p-2 text-destructive hover:bg-destructive/10 rounded-md transition-colors active:scale-95 touch-manipulation self-start" aria-label="Supprimer">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-border bg-muted/30 p-6 space-y-4">
            <div className="flex items-center justify-between text-lg font-bold">
              <span>{t.cart.estimatedTotal || "Total estimé"}</span>
              <span className="text-primary">{total.toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-US')} FCFA</span>
            </div>
            <p className="text-[10px] text-muted-foreground text-center leading-tight">
              {t.cart.whatsappDisclaimer || "En cliquant, vous serez redirigé vers WhatsApp pour finaliser votre demande avec notre équipe De-Lect."}
            </p>
            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 w-full rounded-lg bg-green-600 py-3.5 text-base font-bold text-white hover:bg-green-700 active:opacity-90 transition-all touch-manipulation shadow-lg">
              <MessageCircle className="h-5 w-5" />
              {t.cart.whatsappBtn || "Passer la commande sur WhatsApp"}
            </a>
            <button onClick={clearCart} className="w-full text-xs text-muted-foreground hover:text-destructive transition-colors active:scale-95 touch-manipulation py-2">
              {t.cart.clearCart || "Vider le panier"}
            </button>
          </div>
        )}
      </div>
    </>
  );
}