"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

type Props = {
  demandeId: string;
  statut: string;
};

export function ActionsPanel({ demandeId, statut }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function action(type: string) {
    setLoading(true);
    setMessage("");
    const res = await fetch(`/api/admin/demandes/${demandeId}/action`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: type }),
    });
    const data = await res.json();
    if (res.ok) {
      setMessage(data.message);
      router.refresh();
    } else {
      setMessage(`Erreur : ${data.error}`);
    }
    setLoading(false);
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Actions</CardTitle>
        <CardDescription>
          Faites évoluer le statut de la demande après chaque étape
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {statut === "creee" && (
          <Button
            onClick={() => action("marquer_a_traiter")}
            disabled={loading}
            className="w-full"
          >
            {loading ? "Traitement…" : "Marquer à traiter"}
          </Button>
        )}

        {statut === "a_traiter" && (
          <>
            <Button
              onClick={() => action("stock_confirme")}
              disabled={loading}
              className="w-full"
            >
              {loading ? "Traitement…" : "✓ Stock confirmé"}
            </Button>
            <Button
              onClick={() => action("rupture_stock")}
              disabled={loading}
              variant="destructive"
              className="w-full"
            >
              {loading ? "Traitement…" : "✗ Rupture de stock"}
            </Button>
          </>
        )}

        {statut === "stock_confirme" && (
          <>
            <Button
              onClick={() => action("lien_envoye")}
              disabled={loading}
              className="w-full"
            >
              {loading ? "Traitement…" : "Lien envoyé au client"}
            </Button>
          </>
        )}

        {statut === "lien_envoye" && (
          <>
            <Button
              onClick={() => action("payee")}
              disabled={loading}
              className="w-full"
            >
              {loading ? "Traitement…" : "✓ Paiement reçu"}
            </Button>
            <Button
              onClick={() => action("annulee_sans_paiement")}
              disabled={loading}
              variant="destructive"
              className="w-full"
            >
              {loading ? "Traitement…" : "✗ Annuler (délai dépassé)"}
            </Button>
          </>
        )}

        {statut === "payee" && (
          <Button
            onClick={() => action("en_livraison")}
            disabled={loading}
            className="w-full"
          >
            {loading ? "Traitement…" : "Organiser la livraison"}
          </Button>
        )}

        {statut === "en_livraison" && (
          <Button
            onClick={() => action("cloturee")}
            disabled={loading}
            className="w-full"
          >
            {loading ? "Traitement…" : "Clôturer la demande"}
          </Button>
        )}

        {(statut.startsWith("annulee") || statut === "cloturee") && (
          <p className="text-center text-sm text-muted-foreground">
            Cette demande est terminée.
          </p>
        )}

        {message && (
          <p className="rounded-md bg-accent p-2 text-center text-sm text-accent-foreground">
            {message}
          </p>
        )}
      </CardContent>
    </Card>
  );
}