"use client";

import { useState } from "react";

type Props = { photos: string[]; nomProduit: string };

export function GaleriePhotos({ photos, nomProduit }: Props) {
  const [active, setActive] = useState(0);
  const list = photos.filter(Boolean);
  const current = list[active] ?? list[0] ?? null;

  return (
    <div className="space-y-3">
      {/* Photo principale */}
      <div className="overflow-hidden rounded-lg bg-card shadow-sm">
        {current ? (
          <img
            src={current}
            alt={nomProduit}
            className="aspect-square w-full object-cover"
          />
        ) : (
          <div className="flex aspect-square w-full items-center justify-center bg-muted p-6 text-center text-muted-foreground">
            <p className="text-lg">{nomProduit}</p>
          </div>
        )}
      </div>

      {/* Miniatures switchables */}
      {list.length > 1 && (
        <div className="grid grid-cols-4 gap-2">
          {list.map((url, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setActive(i)}
              className={`aspect-square overflow-hidden rounded-md border-2 transition-all ${
                i === active
                  ? "border-primary ring-2 ring-primary/30"
                  : "border-transparent opacity-70 hover:opacity-100"
              }`}
            >
              <img
                src={url}
                alt={`${nomProduit} — photo ${i + 1}`}
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}