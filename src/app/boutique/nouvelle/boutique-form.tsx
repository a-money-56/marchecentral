"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createSupabaseClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Props = {
  userId: string;
};

export function BoutiqueForm({ userId }: Props) {
  const router = useRouter();
  const [nomPublic, setNomPublic] = useState("");
  const [adresse, setAdresse] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const supabase = createSupabaseClient();

    // 1. Crée la boutique
    const { error: boutiqueError } = await supabase.from("boutiques").insert({
      utilisateur_id: userId,
      nom_public: nomPublic.trim(),
      adresse: adresse.trim() || null,
    });

    if (boutiqueError) {
      setError(`Erreur boutique : ${boutiqueError.message}`);
      setLoading(false);
      return;
    }

    // 2. Active le flag sur l'utilisateur
    const { error: userError } = await supabase
      .from("utilisateurs")
      .update({ boutique_activee: true })
      .eq("id", userId);

    if (userError) {
      setError(`Erreur utilisateur : ${userError.message}`);
      setLoading(false);
      return;
    }

    // 3. Redirige vers le profil
    router.push("/profil");
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="space-y-2">
        <label htmlFor="nom-public" className="text-sm font-medium">
          Nom public de la boutique *
        </label>
        <Input
          id="nom-public"
          value={nomPublic}
          onChange={(e) => setNomPublic(e.target.value)}
          placeholder="Ex. Électricité Pro Douala"
          required
        />
        <p className="text-xs text-muted-foreground">
          Ce nom sera visible par tous les acheteurs.
        </p>
      </div>

      <div className="space-y-2">
        <label htmlFor="adresse" className="text-sm font-medium">
          Adresse / Localisation de la boutique
        </label>
        <Input
          id="adresse"
          value={adresse}
          onChange={(e) => setAdresse(e.target.value)}
          placeholder="Ex. Akwa, Rue de la Joie, Douala"
        />
      </div>

      <div className="rounded-md bg-accent p-3 text-sm text-accent-foreground">
        <p className="font-medium">Vérification par l'équipe Marché Central</p>
        <p className="mt-1 text-xs">
          Après soumission, un employé De-Lect vous appellera dans les 24h pour
          vérifier votre activité et activer la visibilité publique de votre
          boutique.
        </p>
      </div>

      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? "Création…" : "Créer ma boutique"}
      </Button>

      {error && <p className="text-center text-sm text-destructive">{error}</p>}
    </form>
  );
}