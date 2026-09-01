"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createSupabaseClient } from "@/lib/supabase/client";

export function AdminPublicitesForm() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState("");

  const [nom, setNom] = useState("");
  const [lien, setLien] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [dureeJours, setDureeJours] = useState(7);
  const [ordre, setOrdre] = useState(0);

  const supabase = createSupabaseClient();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage("");

    if (!imageFile) {
      setMessage("Veuillez sélectionner une image");
      return;
    }

    startTransition(async () => {
      const fileExt = imageFile.name.split(".").pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from("publicites")
        .upload(fileName, imageFile);

      if (uploadError) {
        setMessage("Erreur lors de l'upload de l'image : " + uploadError.message);
        return;
      }

      const { data: imageData } = supabase.storage
        .from("publicites")
        .getPublicUrl(fileName);

      const dateDebut = new Date().toISOString().split("T")[0];
      const dateFin = new Date();
      dateFin.setDate(dateFin.getDate() + dureeJours);
      const dateFinStr = dateFin.toISOString().split("T")[0];

      const { error } = await supabase.from("publicites").insert({
        nom,
        lien: lien || "/recherche",
        image_url: imageData.publicUrl,
        date_debut: dateDebut,
        date_fin: dateFinStr,
        ordre,
        actif: true,
      });

      if (error) {
        setMessage("Erreur lors de la création : " + error.message);
      } else {
        setMessage("Publicité créée avec succès !");
        setNom("");
        setLien("");
        setImageFile(null);
        setDureeJours(7);
        setOrdre(0);
        router.refresh();
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-xl border border-border bg-card p-6">
      <h2 className="mb-4 text-lg font-semibold text-foreground">
        Ajouter une nouvelle publicité
      </h2>

      <div className="mb-4 grid gap-4 md:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm font-medium text-foreground">
            Nom de l'annonceur *
          </label>
          <input
            type="text"
            value={nom}
            onChange={(e) => setNom(e.target.value)}
            required
            className="w-full rounded-lg border border-input bg-background px-3 py-2 text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            placeholder="Ex. BatimPro Sarl"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-foreground">
            Lien de redirection
          </label>
          <input
            type="text"
            value={lien}
            onChange={(e) => setLien(e.target.value)}
            className="w-full rounded-lg border border-input bg-background px-3 py-2 text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            placeholder="/boutique/batimpro ou https://..."
          />
        </div>
      </div>

      <div className="mb-4 grid gap-4 md:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm font-medium text-foreground">
            Image publicitaire *
          </label>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setImageFile(e.target.files?.[0] || null)}
            required
            className="w-full rounded-lg border border-input bg-background px-3 py-2 text-foreground file:mr-4 file:rounded-md file:border-0 file:bg-primary/10 file:px-3 file:py-1 file:text-sm file:font-medium file:text-primary"
          />
          <p className="mt-1 text-xs text-muted-foreground">
            Format recommandé : 800x400px (JPG, PNG)
          </p>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-foreground">
            Durée d'affichage (jours) *
          </label>
          <input
            type="number"
            min="1"
            max="365"
            value={dureeJours}
            onChange={(e) => setDureeJours(parseInt(e.target.value) || 7)}
            required
            className="w-full rounded-lg border border-input bg-background px-3 py-2 text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
          <p className="mt-1 text-xs text-muted-foreground">
            La publicité sera automatiquement désactivée après cette période
          </p>
        </div>
      </div>

      <div className="mb-4">
        <label className="mb-1 block text-sm font-medium text-foreground">
          Ordre d'affichage
        </label>
        <input
          type="number"
          value={ordre}
          onChange={(e) => setOrdre(parseInt(e.target.value) || 0)}
          className="w-full rounded-lg border border-input bg-background px-3 py-2 text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          placeholder="0 (plus bas = affiché en premier)"
        />
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="w-full rounded-lg bg-primary py-2.5 font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50 transition-colors"
      >
        {isPending ? "Création en cours..." : "Créer la publicité"}
      </button>

      {message && (
        <p
          className={`mt-3 text-center text-sm font-medium ${
            message.includes("succès") ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400"
          }`}
        >
          {message}
        </p>
      )}
    </form>
  );
}