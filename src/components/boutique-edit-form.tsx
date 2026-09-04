"use client";

import { useState } from "react";
import { createSupabaseClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useRouter } from "next/navigation";

// Les mêmes thèmes que pour la création
const THEMES_BOUTIQUE = [
  { id: "bordeaux", nom: "Bordeaux (Automobile / Luxe)", couleur: "#800020" },
  { id: "bleu_pro", nom: "Bleu Pro (Électricité / Tech)", couleur: "#1E40AF" },
  { id: "vert", nom: "Vert (BTP / Écologie)", couleur: "#059669" },
  { id: "orange", nom: "Orange (Plomberie / Artisanat)", couleur: "#EA580C" },
  { id: "gris", nom: "Gris (Industrie / Quincaillerie)", couleur: "#4B5563" },
  { id: "noir", nom: "Noir & Or (Prestige)", couleur: "#111827" },
];

type Props = {
  boutiqueId: string;
  initialNom: string;
  initialAdresse: string | null;
  initialTheme: string | null; // <-- DOIT ÊTRE string | null
};

export function BoutiqueEditForm({ boutiqueId, initialNom, initialAdresse, initialTheme }: Props) {
  const router = useRouter();
  const [nom, setNom] = useState(initialNom);
  const [adresse, setAdresse] = useState(initialAdresse || "");
  const [theme, setTheme] = useState(initialTheme || "#1E40AF");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const supabase = createSupabaseClient();
    const { error } = await supabase
      .from("boutiques")
      .update({
        nom_public: nom.trim(),
        adresse: adresse.trim() || null,
        theme_couleur: theme,
      })
      .eq("id", boutiqueId);

    if (error) {
      setMessage(`Erreur : ${error.message}`);
    } else {
      setMessage("✅ Boutique mise à jour avec succès !");
      router.refresh(); // Rafraîchit les données côté serveur
    }
    setLoading(false);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">Nom public de la boutique</label>
          <Input value={nom} onChange={(e) => setNom(e.target.value)} required />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium">Adresse / Localisation</label>
          <Input value={adresse} onChange={(e) => setAdresse(e.target.value)} />
        </div>
      </div>

      {/* Sélecteur de Thème */}
      <div className="space-y-3 rounded-xl border border-border/50 bg-muted/30 p-4">
        <label className="text-sm font-bold text-foreground">Identité visuelle (Thème)</label>
        <p className="text-xs text-muted-foreground">
          Cette couleur sera utilisée pour votre page vitrine publique.
        </p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {THEMES_BOUTIQUE.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTheme(t.couleur)}
              className={`flex items-center gap-2 rounded-lg border-2 p-2 transition-all ${
                theme === t.couleur ? "border-primary ring-2 ring-primary/20 scale-[1.02]" : "border-border hover:border-primary/50"
              }`}
            >
              <div className="h-6 w-6 rounded-full shadow-sm" style={{ backgroundColor: t.couleur }} />
              <span className="text-xs font-medium text-foreground truncate">{t.nom.split(" (")[0]}</span>
            </button>
          ))}
        </div>
      </div>

      <Button type="submit" disabled={loading} className="w-full">
        {loading ? "Mise à jour..." : "Enregistrer les modifications"}
      </Button>

      {message && (
        <p className={`text-center text-sm font-medium ${message.includes("Erreur") ? "text-destructive" : "text-green-600"}`}>
          {message}
        </p>
      )}
    </form>
  );
}