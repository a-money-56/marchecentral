"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Props = {
  boutiqueId: string;
  initial: { nom_public: string; adresse: string | null };
};

export function BoutiqueEditForm({ boutiqueId, initial }: Props) {
  const router = useRouter();
  const [nom, setNom] = useState(initial.nom_public);
  const [adresse, setAdresse] = useState(initial.adresse ?? "");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function submit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const res = await fetch("/api/vendeur/boutique", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nom_public: nom, adresse }),
    });
    const data = await res.json();

    if (!res.ok) {
      setMessage(data?.error ?? "Erreur");
    } else {
      setMessage("Boutique mise à jour ✔");
      router.refresh();
    }
    setLoading(false);
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="space-y-2">
        <label htmlFor="nom_public" className="text-sm font-medium">
          Nom public de la boutique *
        </label>
        <Input
          id="nom_public"
          value={nom}
          onChange={(e) => setNom(e.target.value)}
          required
        />
        <p className="text-xs text-muted-foreground">
          Ce nom est visible publiquement sur Marché Central et dans la
          recherche.
        </p>
      </div>
      <div className="space-y-2">
        <label htmlFor="adresse" className="text-sm font-medium">
          Adresse (visible publiquement)
        </label>
        <Input
          id="adresse"
          value={adresse}
          onChange={(e) => setAdresse(e.target.value)}
          placeholder="Ex. Douala, Akwa"
        />
      </div>
      <Button type="submit" disabled={loading}>
        {loading ? "Enregistrement…" : "Enregistrer"}
      </Button>
      {message && <p className="text-sm text-muted-foreground">{message}</p>}
    </form>
  );
}