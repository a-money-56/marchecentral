"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

type Props = {
  demandeId: string;
  statut: string;
  livraison: { id: string; sous_traitant: string; statut: string; date_livraison?: string } | null;
};

export function LivraisonPanel({ demandeId, statut, livraison }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [sousTraitant, setSousTraitant] = useState<"yango" | "gozem" | "autre">("yango");
  const [autreNom, setAutreNom] = useState("");

  async function organiserLivraison() {
    setLoading(true);
    setMessage("");
    const nomFinal = sousTraitant === "autre" ? autreNom : sousTraitant;
    const res = await fetch(`/api/admin/demandes/${demandeId}/action`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "en_livraison", sous_traitant: nomFinal }),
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

  async function marquerLivree() {
    setLoading(true);
    setMessage("");
    const res = await fetch(`/api/admin/demandes/${demandeId}/action`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "cloturee" }),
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

  // Si la demande est annulée, ne rien afficher
  if (statut.startsWith("annulee")) {
    return null;
  }

  // MODE LECTURE SEULE : demande clôturée → afficher l'historique de livraison
  if (statut === "cloturee" && livraison) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Livraison</CardTitle>
          <CardDescription>Historique de la livraison</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <p>
            <span className="font-medium">Sous-traitant :</span> {livraison.sous_traitant}
          </p>
          <p>
            <span className="font-medium">Statut :</span> Livrée
          </p>
          {livraison.date_livraison && (
            <p>
              <span className="font-medium">Livrée le :</span>{" "}
              {new Date(livraison.date_livraison).toLocaleString("fr-FR")}
            </p>
          )}
        </CardContent>
      </Card>
    );
  }

  // Afficher uniquement si la demande est payée ou en livraison
  if (statut !== "payee" && statut !== "en_livraison") {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Livraison</CardTitle>
        <CardDescription>
          {statut === "payee"
            ? "Organisez la livraison avec un sous-traitant"
            : "Suivi de la livraison en cours"}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {statut === "payee" && !livraison && (
          <>
            <div className="space-y-2">
              <Label>Sous-traitant</Label>
              <RadioGroup
                value={sousTraitant}
                onValueChange={(value) => setSousTraitant(value as any)}
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="yango" id="yango" />
                  <Label htmlFor="yango">Yango</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="gozem" id="gozem" />
                  <Label htmlFor="gozem">Gozem</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="autre" id="autre" />
                  <Label htmlFor="autre">Autre</Label>
                </div>
              </RadioGroup>
            </div>

            {sousTraitant === "autre" && (
              <div className="space-y-2">
                <Label htmlFor="autre-nom">Nom du sous-traitant</Label>
                <Input
                  id="autre-nom"
                  value={autreNom}
                  onChange={(e) => setAutreNom(e.target.value)}
                  placeholder="Ex: Coursier local"
                />
              </div>
            )}

            <Button
              onClick={organiserLivraison}
              disabled={loading || (sousTraitant === "autre" && !autreNom.trim())}
              className="w-full"
            >
              {loading ? "Traitement…" : "Organiser la livraison"}
            </Button>
          </>
        )}

        {livraison && (
          <>
            <div className="space-y-2 text-sm">
              <p>
                <span className="font-medium">Sous-traitant :</span> {livraison.sous_traitant}
              </p>
              <p>
                <span className="font-medium">Statut :</span>{" "}
                {livraison.statut === "en_cours" ? "En cours" : "Livrée"}
              </p>
              {livraison.date_livraison && (
                <p>
                  <span className="font-medium">Date de livraison :</span>{" "}
                  {new Date(livraison.date_livraison).toLocaleString("fr-FR")}
                </p>
              )}
            </div>

            {statut === "en_livraison" && livraison.statut === "en_cours" && (
              <Button onClick={marquerLivree} disabled={loading} className="w-full">
                {loading ? "Traitement…" : "✓ Marquer livré & clôturer"}
              </Button>
            )}
          </>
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