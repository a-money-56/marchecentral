"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

function calculerMarge(prixFournisseur: number, prixVente: number) {
  const margeFCFA = prixVente - prixFournisseur;
  const margePourcent = prixFournisseur > 0 ? (margeFCFA / prixFournisseur) * 100 : 0;
  return { margeFCFA, margePourcent };
}

function margeAutomatique(prixFournisseur: number) {
  if (prixFournisseur < 10000) return 0.30;
  if (prixFournisseur <= 100000) return 0.20;
  return 0.10;
}

type Props = {
  demandeId: string;
  prixFournisseur: number;
  prixVenteStandard: number;
  prixVenteNegocie: number | null;
  statut: string;
};

export function AjustementPrixPanel({
  demandeId,
  prixFournisseur,
  prixVenteStandard,
  prixVenteNegocie,
  statut,
}: Props) {
  const router = useRouter();
  const [prixSaisi, setPrixSaisi] = useState<string>(
    prixVenteNegocie?.toString() ?? ""
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const prixActuel = prixSaisi.trim()
    ? Number(prixSaisi)
    : prixVenteStandard;
  const { margeFCFA, margePourcent } = calculerMarge(prixFournisseur, prixActuel);
  const margeAuto = margeAutomatique(prixFournisseur);
  const margeAutoPourcent = margeAuto * 100;
  const sousBarème = margePourcent < margeAutoPourcent;
  const margeNegative = margeFCFA < 0;

  const peutModifier = ["creee", "a_traiter"].includes(statut);

  async function sauvegarder() {
    if (!prixSaisi.trim()) {
      setError("Saisissez un prix");
      return;
    }
    const prix = Number(prixSaisi);
    if (Number.isNaN(prix) || prix < 0) {
      setError("Prix invalide");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`/api/admin/demandes/${demandeId}/action`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "ajuster_prix",
          prix_vente_negocie: prix,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Erreur");
        return;
      }
      router.refresh();
    } catch {
      setError("Erreur réseau");
    } finally {
      setLoading(false);
    }
  }

  async function reinitialiser() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/demandes/${demandeId}/action`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "ajuster_prix",
          prix_vente_negocie: null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Erreur");
        return;
      }
      setPrixSaisi("");
      router.refresh();
    } catch {
      setError("Erreur réseau");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Ajustement prix & marge</CardTitle>
        <CardDescription>
          Ajustez le prix de vente pour cette demande (négociation spéciale,
          gros volume). Le prix catalogue reste inchangé.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Prix fournisseur (privé) */}
        <div className="rounded-lg bg-muted p-3">
          <p className="text-xs font-medium text-muted-foreground">
            Prix fournisseur (privé)
          </p>
          <p className="text-lg font-bold">
            {prixFournisseur.toLocaleString("fr-FR")} FCFA
          </p>
        </div>

        {/* Marge automatique */}
        <div className="rounded-lg border border-border p-3">
          <p className="text-xs font-medium text-muted-foreground">
            Marge automatique (barème)
          </p>
          <p className="text-sm">
            +{margeAutoPourcent.toFixed(0)}% →{" "}
            <span className="font-bold">
              {prixVenteStandard.toLocaleString("fr-FR")} FCFA
            </span>
          </p>
        </div>

        {/* Prix négocié (modifiable) */}
        {peutModifier ? (
          <div className="space-y-2">
            <Label htmlFor="prix_negocie">Prix de vente négocié (FCFA)</Label>
            <Input
              id="prix_negocie"
              type="number"
              min={0}
              value={prixSaisi}
              onChange={(e) => setPrixSaisi(e.target.value)}
              placeholder={prixVenteStandard.toString()}
              disabled={loading}
            />
            <p className="text-xs text-muted-foreground">
              Laissez vide pour utiliser le prix standard
            </p>
          </div>
        ) : (
          <div className="rounded-lg bg-accent p-3">
            <p className="text-xs font-medium text-muted-foreground">
              Prix de vente négocié
            </p>
            <p className="text-lg font-bold">
              {prixVenteNegocie
                ? `${prixVenteNegocie.toLocaleString("fr-FR")} FCFA`
                : `${prixVenteStandard.toLocaleString("fr-FR")} FCFA (standard)`}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Non modifiable (statut : {statut})
            </p>
          </div>
        )}

        {/* Calcul marge résultante */}
        {prixSaisi.trim() && (
          <div
            className={`rounded-lg border p-3 ${
              margeNegative
                ? "border-red-300 bg-red-50"
                : sousBarème
                  ? "border-orange-300 bg-orange-50"
                  : "border-green-300 bg-green-50"
            }`}
          >
            <p className="text-xs font-medium text-muted-foreground">
              Marge résultante
            </p>
            <div className="flex items-center gap-2">
              <p className="text-lg font-bold">
                {margeFCFA.toLocaleString("fr-FR")} FCFA
              </p>
              <Badge
                variant={
                  margeNegative
                    ? "destructive"
                    : sousBarème
                      ? "warning"
                      : "success"
                }
              >
                {margePourcent.toFixed(1)}%
              </Badge>
            </div>
            {margeNegative && (
              <p className="mt-1 text-xs text-red-600">
                ⚠️ Marge négative — vous perdez de l'argent sur cette vente
              </p>
            )}
            {sousBarème && !margeNegative && (
              <p className="mt-1 text-xs text-orange-600">
                ⚠️ Marge sous le barème ({margeAutoPourcent.toFixed(0)}%)
              </p>
            )}
            {!sousBarème && !margeNegative && (
              <p className="mt-1 text-xs text-green-600">
                ✓ Marge conforme au barème
              </p>
            )}
          </div>
        )}

        {/* Boutons d'action */}
        {peutModifier && (
          <div className="flex gap-2">
            <Button onClick={sauvegarder} disabled={loading || !prixSaisi.trim()}>
              {loading ? "Enregistrement…" : "Enregistrer"}
            </Button>
            {prixVenteNegocie !== null && (
              <Button
                variant="outline"
                onClick={reinitialiser}
                disabled={loading}
              >
                Réinitialiser (prix standard)
              </Button>
            )}
          </div>
        )}

        {error && <p className="text-sm text-destructive">{error}</p>}
      </CardContent>
    </Card>
  );
}