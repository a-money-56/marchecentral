"use client";

import { useEffect } from "react";

export function TraceurCategorie({ categorie }: { categorie: string }) {
  useEffect(() => {
    try {
      const raw = localStorage.getItem("mc_categories_vues");
      const entries = raw
        ? (JSON.parse(raw) as { cat: string; t: number }[])
        : [];
      entries.unshift({ cat: categorie, t: Date.now() });
      localStorage.setItem(
        "mc_categories_vues",
        JSON.stringify(entries.slice(0, 10)),
      );
    } catch {
      // stockage indisponible : on ignore
    }
  }, [categorie]);

  return null;
}