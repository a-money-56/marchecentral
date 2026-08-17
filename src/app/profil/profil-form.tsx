"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createSupabaseClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Props = {
  initial: {
    nom_entreprise_ou_personne: string | null;
    email: string | null;
    localisation: string | null;
  };
};

export function ProfilForm({ initial }: Props) {
  const router = useRouter();
  const [nom, setNom] = useState(initial.nom_entreprise_ou_personne ?? "");
  const [email, setEmail] = useState(initial.email ?? "");
  const [localisation, setLocalisation] = useState(initial.localisation ?? "");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function submit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const supabase = createSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setMessage("Session expirée. Reconnecte-toi.");
      setLoading(false);
      return;
    }

    const { error } = await supabase
      .from("utilisateurs")
      .update({
        nom_entreprise_ou_personne: nom.trim(),
        email: email.trim() || null,
        localisation: localisation.trim() || null,
      })
      .eq("id", user.id);

    if (error) {
      setMessage(error.message);
    } else {
      setMessage("Profil mis à jour ✔");
      router.refresh();
    }
    setLoading(false);
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="space-y-2">
        <label htmlFor="nom" className="text-sm font-medium">
          Nom d'entreprise ou nom complet *
        </label>
        <Input
          id="nom"
          value={nom}
          onChange={(e) => setNom(e.target.value)}
          placeholder="Ex. Batir Plus SARL / Jean Kamga"
          required
        />
      </div>
      <div className="space-y-2">
        <label htmlFor="email" className="text-sm font-medium">
          Email
        </label>
        <Input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="contact@entreprise.cm"
        />
      </div>
      <div className="space-y-2">
        <label htmlFor="localisation" className="text-sm font-medium">
          Localisation (ville, quartier)
        </label>
        <Input
          id="localisation"
          value={localisation}
          onChange={(e) => setLocalisation(e.target.value)}
          placeholder="Ex. Douala, Akwa"
        />
      </div>
      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? "Enregistrement…" : "Enregistrer"}
      </Button>
      {message && (
        <p className="text-center text-sm text-muted-foreground">{message}</p>
      )}
    </form>
  );
}