"use client";

import { useState, useTransition, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createSupabaseClient } from "@/lib/supabase/client";

type PubliciteData = {
  id?: string;
  nom: string;
  lien: string;
  image_url: string;
  date_debut: string;
  date_fin: string;
  ordre: number;
  actif: boolean;
};

type Props = {
  mode: "create" | "edit";
  initialData?: PubliciteData | null;
};

export function AdminPublicitesForm({ mode, initialData }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState("");

  const [nom, setNom] = useState(initialData?.nom || "");
  const [lien, setLien] = useState(initialData?.lien || "");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState(initialData?.image_url || "");
  
  // Calculer la durée en jours si on est en mode édition
  const [dureeJours, setDureeJours] = useState(() => {
    if (initialData?.date_debut && initialData?.date_fin) {
      const debut = new Date(initialData.date_debut);
      const fin = new Date(initialData.date_fin);
      const diffTime = Math.abs(fin.getTime() - debut.getTime());
      return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) || 7;
    }
    return 7;
  });
  
  const [ordre, setOrdre] = useState(initialData?.ordre || 0);

  const supabase = createSupabaseClient();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage("");

    let finalImageUrl = initialData?.image_url || "";

    if (imageFile) {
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

        const { data: imageData } = supabase.storage.from("publicites").getPublicUrl(fileName);
        finalImageUrl = imageData.publicUrl;
        proceedWithSave(finalImageUrl);
      });
    } else {
      if (mode === "create") {
        setMessage("Veuillez sélectionner une image");
        return;
      }
      proceedWithSave(finalImageUrl);
    }
  }

  function proceedWithSave(imageUrl: string) {
    startTransition(async () => {
      const dateDebut = initialData?.date_debut || new Date().toISOString().split("T")[0];
      const dateFin = new Date();
      // Si on modifie, on ajoute la durée à la date de début existante, sinon à aujourd'hui
      const baseDate = initialData?.date_debut ? new Date(initialData.date_debut) : new Date();
      baseDate.setDate(baseDate.getDate() + dureeJours);
      const dateFinStr = baseDate.toISOString().split("T")[0];

      const dataToSave = {
        nom,
        lien: lien || "/recherche",
        image_url: imageUrl,
        date_debut: dateDebut,
        date_fin: dateFinStr,
        ordre,
      };

      let error;
      if (mode === "edit" && initialData?.id) {
        const res = await supabase.from("publicites").update(dataToSave).eq("id", initialData.id);
        error = res.error;
      } else {
        const res = await supabase.from("publicites").insert({ ...dataToSave, actif: true });
        error = res.error;
      }

      if (error) {
        setMessage("Erreur : " + error.message);
      } else {
        setMessage(mode === "edit" ? "Publicité modifiée avec succès !" : "Publicité créée avec succès !");
        if (mode === "create") {
          setNom(""); setLien(""); setImageFile(null); setPreviewUrl(""); setDureeJours(7); setOrdre(0);
        }
        router.refresh();
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-xl border border-border bg-card p-6">
      <h2 className="mb-4 text-lg font-semibold text-foreground">
        {mode === "edit" ? "Modifier la publicité" : "Ajouter une nouvelle publicité"}
      </h2>

      <div className="mb-4 grid gap-4 md:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm font-medium text-foreground">Nom de l'annonceur *</label>
          <input type="text" value={nom} onChange={(e) => setNom(e.target.value)} required className="w-full rounded-lg border border-input bg-background px-3 py-2 text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20" placeholder="Ex. BatimPro Sarl" />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-foreground">Lien de redirection</label>
          <input type="text" value={lien} onChange={(e) => setLien(e.target.value)} className="w-full rounded-lg border border-input bg-background px-3 py-2 text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20" placeholder="/boutique/batimpro ou https://..." />
        </div>
      </div>

      <div className="mb-4 grid gap-4 md:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm font-medium text-foreground">Image publicitaire {mode === "create" ? "*" : "(laisser vide pour garder l'actuelle)"}</label>
          <input type="file" accept="image/*" onChange={(e) => {
            const file = e.target.files?.[0] || null;
            setImageFile(file);
            if (file) setPreviewUrl(URL.createObjectURL(file));
          }} className="w-full rounded-lg border border-input bg-background px-3 py-2 text-foreground file:mr-4 file:rounded-md file:border-0 file:bg-primary/10 file:px-3 file:py-1 file:text-sm file:font-medium file:text-primary" />
          {previewUrl && <img src={previewUrl} alt="Aperçu" className="mt-2 h-20 w-auto rounded-md border border-border object-cover" />}
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-foreground">Durée d'affichage (jours) *</label>
          <input type="number" min="1" max="365" value={dureeJours} onChange={(e) => setDureeJours(parseInt(e.target.value) || 7)} required className="w-full rounded-lg border border-input bg-background px-3 py-2 text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20" />
          <p className="mt-1 text-xs text-muted-foreground">La publicité sera automatiquement masquée après cette période.</p>
        </div>
      </div>

      <div className="mb-4">
        <label className="mb-1 block text-sm font-medium text-foreground">Ordre d'affichage</label>
        <input type="number" value={ordre} onChange={(e) => setOrdre(parseInt(e.target.value) || 0)} className="w-full rounded-lg border border-input bg-background px-3 py-2 text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20" placeholder="0 (plus bas = affiché en premier)" />
      </div>

      <button type="submit" disabled={isPending} className="w-full rounded-lg bg-primary py-2.5 font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50 transition-colors">
        {isPending ? "Traitement en cours..." : (mode === "edit" ? "Enregistrer les modifications" : "Créer la publicité")}
      </button>

      {message && (
        <p className={`mt-3 text-center text-sm font-medium ${message.includes("succès") ? "text-emerald-600" : "text-red-600"}`}>
          {message}
        </p>
      )}
    </form>
  );
}