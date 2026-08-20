"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

type Props = {
  demandeId: string;
  statut: string;
  onAction?: (type: string, extra?: any) => Promise<{ ok: boolean; message: string }>;
};

export function ActionsPanel({ demandeId, statut, onAction }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function action(type: string, extra: any = {}) {
    setLoading(true);
    setMessage("");

    try {
      const res = await fetch(`/api/admin/demandes/${demandeId}/action`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: type, ...extra }),
      });

      // Vérifier que la réponse est bien du JSON avant de parser
      const contentType = res.headers.get("content-type") || "";
      if (!contentType.includes("application/json")) {
        const text = await res.text();
        console.error("Réponse non-JSON du serveur:", text);
        setMessage(`Erreur serveur (${res.status}). Consultez les logs.`);
        setLoading(false);
        return;
      }

      const data = await res.json();
      if (res.ok) {
        setMessage(data.message);
        router.refresh();
      } else {
        setMessage(`Erreur : ${data.error || "inconnue"}`);
      }
    } catch (err) {
      console.error("Erreur réseau:", err);
      setMessage("Erreur de connexion au serveur");
    } finally {
      setLoading(false);
    }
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
          <Button
            onClick={() => action("lien_envoye")}
            disabled={loading}
            className="w-full"
          >
            {loading ? "Traitement…" : "Lien envoyé au client"}
          </Button>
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