"use client";

import { useState } from "react";

type Photo = { url: string; label: string };

export function PhotoViewer({ photos }: { photos: Photo[] }) {
  const [selected, setSelected] = useState<Photo | null>(null);

  if (photos.length === 0) {
    return (
      <span className="text-xs italic text-muted-foreground">Aucune photo</span>
    );
  }

  return (
    <>
      <div className="flex gap-2">
        {photos.map((p, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setSelected(p)}
            className="relative h-16 w-16 overflow-hidden rounded-md border border-border bg-muted transition-transform hover:scale-105"
            title={`Agrandir ${p.label}`}
          >
            <img
              src={p.url}
              alt={p.label}
              className="h-full w-full object-cover"
            />
          </button>
        ))}
      </div>

      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="relative max-h-[90vh] max-w-3xl overflow-hidden rounded-xl bg-card shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80"
              aria-label="Fermer"
            >
              ✕
            </button>
            <img
              src={selected.url}
              alt={selected.label}
              className="max-h-[85vh] w-full object-contain"
            />
            <p className="bg-card px-4 py-2 text-sm text-muted-foreground">
              {selected.label}
            </p>
          </div>
        </div>
      )}
    </>
  );
}