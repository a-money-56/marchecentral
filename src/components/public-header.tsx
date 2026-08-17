"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Input } from "@/components/ui/input";

export function PublicHeader() {
  const router = useRouter();
  const [q, setQ] = useState("");

  function submit(e: FormEvent) {
    e.preventDefault();
    router.push(`/recherche?q=${encodeURIComponent(q.trim())}`);
  }

  return (
    <header className="sticky top-0 z-10 border-b border-border bg-card">
      <div className="mx-auto flex max-w-5xl items-center gap-4 px-4 py-3">
        <Link
          href="/"
          className="text-lg font-extrabold tracking-tight text-primary"
        >
          DEALER
        </Link>
        <form onSubmit={submit} className="flex-1">
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Rechercher un produit, une marque…"
          />
        </form>
        <Link
          href="/profil"
          className="text-sm text-muted-foreground hover:text-foreground"
        >
          Mon compte
        </Link>
      </div>
    </header>
  );
}