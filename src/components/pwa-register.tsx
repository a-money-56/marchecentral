"use client";

import { useEffect } from "react";

export function PwaRegister() {
  useEffect(() => {
    // Le service worker ne s'enregistre qu'en production :
    // en dev, il servirait d'anciens bundles et casserait l'hydratation
    if (process.env.NODE_ENV !== "production") return;
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
  }, []);

  return null;
}