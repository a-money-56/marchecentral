"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";

type Props = {
  vendeurId: string;
  nom: string;
  verifie: boolean;
};

export function VerifierButton({ vendeurId, nom, verifie }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function basculer() {
    if (verifie) {
      const ok = window.confirm(
        `Retirer la vérification de ${nom} ? Ses annonces ne seront plus visibles publiquement.`,
      );
      if (!ok) return;
    }

    setLoading(true);
    setMessage("");
    try {
      const res = await fetch(`/api/admin/vendeurs/${vendeurId}/verifier`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ verifie: !verifie }),
      });

      const contentType = res.headers.get("content-type") || "";
      if (!contentType.includes("application/json")) {
        setMessage(`Erreur serveur (${res.status})`);
        setLoading(false);
        return;
      }

      const data = await res.json();
      if (res.ok) {
        router.refresh();
      } else {
        setMessage(data.error || "Erreur");
      }
    } catch {
      setMessage("Erreur de connexion");
    }
    setLoading(false);
  }

  return (
    <div className="space-y-1">
      <Button
        onClick={basculer}
        disabled={loading}
        variant={verifie ? "outline" : "default"}
        size="sm"
        className="w-full"
      >
        {loading ? "…" : verifie ? "Retirer la vérification" : "✓ Marquer vérifié"}
      </Button>
      {message && <p className="text-xs text-red-600">{message}</p>}
    </div>
  );
}