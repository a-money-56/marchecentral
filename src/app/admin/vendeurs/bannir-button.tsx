"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

type Props = { vendeurId: string; nom: string; bannie: boolean };

export function BannirButton({ vendeurId, nom, bannie }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function onClick() {
    const confirmation = bannie
      ? `Réactiver la boutique de ${nom} ? Ses annonces redeviendront visibles publiquement.`
      : `Bannir la boutique de ${nom} ? Ses annonces seront immédiatement masquées du public (spec §7).`;
    if (!window.confirm(confirmation)) return;

    setLoading(true);
    const res = await fetch(`/api/admin/vendeurs/${vendeurId}/bannir`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bannie: !bannie }),
    });
    if (res.ok) {
      router.refresh();
    } else {
      alert("Erreur lors de l'opération");
    }
    setLoading(false);
  }

  return (
    <Button
      variant={bannie ? "outline" : "destructive"}
      size="sm"
      onClick={onClick}
      disabled={loading}
    >
      {bannie ? "Réactiver" : "Bannir"}
    </Button>
  );
}