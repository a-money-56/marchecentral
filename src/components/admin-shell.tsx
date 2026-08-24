"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { AdminNav } from "@/components/admin-nav";

const STORAGE_KEY = "mc_admin_theme";

function lireThemeSombre(): boolean {
  if (typeof window === "undefined") return true;
  try {
    return localStorage.getItem(STORAGE_KEY) !== "light";
  } catch {
    return true;
  }
}

/* Enveloppe simple pour la page de connexion */
export function AdminSurface({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const [dark, setDark] = useState(true);

  useEffect(() => {
    setDark(lireThemeSombre());
  }, []);

  return (
    <div className={`${dark ? "admin-dark" : ""} ${className}`.trim()}>
      {children}
    </div>
  );
}

/* Coque complète du back-office */
export function AdminShell({ children }: { children: ReactNode }) {
  const [dark, setDark] = useState(true);

  useEffect(() => {
    setDark(lireThemeSombre());
  }, []);

  function onLogoClick() {
    setDark((d) => {
      const next = !d;
      try {
        localStorage.setItem(STORAGE_KEY, next ? "dark" : "light");
      } catch {
        // stockage indisponible : bascule active pour la session
      }
      return next;
    });
  }

  return (
    <div className={`${dark ? "admin-dark" : ""} min-h-screen bg-muted`}>
      <header className="sticky top-0 z-10 border-b border-border bg-card shadow-sm">
        <div className="mx-auto max-w-5xl px-4">
          <div className="flex items-center justify-between py-3">
            {/* Le logo = interrupteur clair/sombre */}
            <button
              type="button"
              onClick={onLogoClick}
              className="text-lg font-extrabold tracking-tight"
            >
              <span className="text-foreground">marche</span>
              <span className="text-primary">central</span>
              <span className="ml-2 hidden text-sm font-medium text-muted-foreground sm:inline">
                Back-office
              </span>
            </button>
            <Link
              href="/"
              className="text-sm text-muted-foreground hover:text-foreground"
            >
              Voir le site →
            </Link>
          </div>
          <AdminNav />
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-4 md:py-6">{children}</main>
    </div>
  );
}