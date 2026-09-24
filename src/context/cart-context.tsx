"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";

export type CartItem = {
  id: string;
  nom_produit: string;
  prix_vente: number;
  photo_url: string | null;
  boutique_nom: string | null;
};

type CartContextType = {
  items: CartItem[];
  addItem: (item: CartItem, openDrawer?: boolean) => void; // <-- Paramètre ajouté
  removeItem: (id: string) => void;
  clearCart: () => void;
  total: number;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
};

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("marchecentral_cart");
      if (saved) setItems(JSON.parse(saved));
    } catch (e) { console.error("Erreur chargement panier", e); }
  }, []);

  useEffect(() => {
    localStorage.setItem("marchecentral_cart", JSON.stringify(items));
  }, [items]);

  const addItem = (item: CartItem, openDrawer = true) => { // <-- Valeur par défaut à true
    setItems((prev) => {
      if (prev.find((i) => i.id === item.id)) return prev;
      return [...prev, item];
    });
    if (openDrawer) {
      setIsOpen(true);
    }
  };

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  };

  const clearCart = () => setItems([]);
  const total = items.reduce((sum, item) => sum + item.prix_vente, 0);

  return (
    <CartContext.Provider value={{ items, addItem, removeItem, clearCart, total, isOpen, setIsOpen }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart doit être utilisé dans un CartProvider");
  return context;
}