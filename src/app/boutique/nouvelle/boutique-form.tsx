"use client";

import { useState, useRef, type FormEvent, type ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import { createSupabaseClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Props = {
  userId: string;
};

// Fonction de compression d'image côté client
async function compresserImage(file: File, maxWidth = 1200, quality = 0.85): Promise<File> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        // Calcul des nouvelles dimensions (conserver le ratio)
        let width = img.width;
        let height = img.height;
        
        if (width > maxWidth) {
          height = (height * maxWidth) / width;
          width = maxWidth;
        }

        // Création du canvas
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        
        if (!ctx) {
          reject(new Error("Impossible de créer le canvas"));
          return;
        }

        // Dessin de l'image redimensionnée
        ctx.drawImage(img, 0, 0, width, height);

        // Conversion en Blob JPEG compressé
        canvas.toBlob(
          (blob) => {
            if (!blob) {
              reject(new Error("Échec de la compression"));
              return;
            }
            
            // Création du nouveau fichier
            const compressedFile = new File([blob], file.name.replace(/\.[^.]+$/, ".jpg"), {
              type: "image/jpeg",
            });
            
            resolve(compressedFile);
          },
          "image/jpeg",
          quality
        );
      };
      img.onerror = () => reject(new Error("Impossible de charger l'image"));
      img.src = e.target?.result as string;
    };
    reader.onerror = () => reject(new Error("Impossible de lire le fichier"));
    reader.readAsDataURL(file);
  });
}

export function BoutiqueForm({ userId }: Props) {
  const router = useRouter();
  const [nomPublic, setNomPublic] = useState("");
  const [adresse, setAdresse] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [compressionEnCours, setCompressionEnCours] = useState(false);

  const [photo1File, setPhoto1File] = useState<File | null>(null);
  const [photo2File, setPhoto2File] = useState<File | null>(null);
  const [photo1Preview, setPhoto1Preview] = useState<string | null>(null);
  const [photo2Preview, setPhoto2Preview] = useState<string | null>(null);

  const photo1InputRef = useRef<HTMLInputElement>(null);
  const photo2InputRef = useRef<HTMLInputElement>(null);

  async function handlePhotoChange(e: ChangeEvent<HTMLInputElement>, which: 1 | 2) {
    const file = e.target.files?.[0] ?? null;
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Le fichier doit être une image (JPG, PNG, HEIC…).");
      return;
    }

    setError("");
    setCompressionEnCours(true);

    try {
      // Compression automatique de l'image
      const compressedFile = await compresserImage(file, 1200, 0.85);
      
      const previewUrl = URL.createObjectURL(compressedFile);

      if (which === 1) {
        setPhoto1File(compressedFile);
        setPhoto1Preview(previewUrl);
      } else {
        setPhoto2File(compressedFile);
        setPhoto2Preview(previewUrl);
      }
    } catch (err) {
      setError("Erreur lors de la compression de l'image. Essayez une autre photo.");
      console.error("Erreur compression:", err);
    } finally {
      setCompressionEnCours(false);
    }
  }

  function removePhoto(which: 1 | 2) {
    if (which === 1) {
      if (photo1Preview) URL.revokeObjectURL(photo1Preview);
      setPhoto1File(null);
      setPhoto1Preview(null);
      if (photo1InputRef.current) photo1InputRef.current.value = "";
    } else {
      if (photo2Preview) URL.revokeObjectURL(photo2Preview);
      setPhoto2File(null);
      setPhoto2Preview(null);
      if (photo2InputRef.current) photo2InputRef.current.value = "";
    }
  }

  async function uploadPhoto(file: File): Promise<string> {
    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch("/api/vendeur/upload-photo-boutique", {
      method: "POST",
      body: formData,
    });

    if (!res.ok) {
      const errorText = await res.text();
      console.error("Erreur brute de l'API upload:", res.status, errorText);
      
      let errorMsg = "Échec de l'upload";
      try {
        const data = JSON.parse(errorText);
        errorMsg = data.error ?? errorMsg;
      } catch (e) {
        errorMsg = errorText || errorMsg;
      }
      throw new Error(errorMsg);
    }

    const data = await res.json();
    return data.url;
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError("");

    if (!photo1File || !photo2File) {
      setError("Veuillez fournir les 2 photos de votre boutique.");
      return;
    }

    setLoading(true);

    try {
      const [photo1Url, photo2Url] = await Promise.all([
        uploadPhoto(photo1File),
        uploadPhoto(photo2File),
      ]);

      const supabase = createSupabaseClient();

      await supabase.from("utilisateurs").upsert(
        { id: userId },
        { onConflict: "id" }
      );

      const { error: boutiqueError } = await supabase.from("boutiques").insert({
        utilisateur_id: userId,
        nom_public: nomPublic.trim(),
        adresse: adresse.trim() || null,
        photo_1_url: photo1Url,
        photo_2_url: photo2Url,
      });

      if (boutiqueError) {
        setError(`Erreur boutique : ${boutiqueError.message}`);
        setLoading(false);
        return;
      }

      const { error: userError } = await supabase
        .from("utilisateurs")
        .update({ boutique_activee: true })
        .eq("id", userId);

      if (userError) {
        setError(`Erreur utilisateur : ${userError.message}`);
        setLoading(false);
        return;
      }

      router.push("/profil");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur lors de l'upload des photos");
      setLoading(false);
    }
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

      <div className="space-y-3">
        <div>
          <label className="text-sm font-medium">
            Photos réelles de votre boutique *
          </label>
          <p className="mt-1 text-xs text-muted-foreground">
            Devanture, enseigne, intérieur, rayonnage… toute photo qui prouve
            l'existence réelle de votre activité.
          </p>
        </div>

        <div className="rounded-md border border-primary/30 bg-primary/5 p-3 text-sm">
          <p className="flex items-start gap-2">
            <span aria-hidden className="text-base">📸</span>
            <span>
              <span className="font-medium">Validation rapide + protection</span>
              <br />
              <span className="text-xs text-muted-foreground">
                Les photos réelles nous permettent de valider votre boutique
                plus rapidement et de <strong>protéger votre identité</strong>{" "}
                contre toute usurpation.
              </span>
            </span>
          </p>
        </div>

        {/* Photo 1 */}
        <div className="space-y-2">
          <label className="text-xs font-medium text-muted-foreground">
            Photo 1 (obligatoire)
          </label>
          {compressionEnCours ? (
            <div className="flex aspect-video w-full items-center justify-center rounded-lg border-2 border-dashed border-primary/50 bg-primary/5">
              <div className="text-center">
                <div className="mb-2 h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent mx-auto" />
                <p className="text-sm text-muted-foreground">Compression en cours…</p>
              </div>
            </div>
          ) : photo1Preview ? (
            <div className="relative aspect-video overflow-hidden rounded-lg border border-border bg-muted">
              <img src={photo1Preview} alt="Photo 1" className="h-full w-full object-cover" />
              <button
                type="button"
                onClick={() => removePhoto(1)}
                className="absolute right-2 top-2 rounded-full bg-destructive px-2 py-1 text-xs font-medium text-destructive-foreground shadow hover:bg-destructive/90"
              >
                ✕ Retirer
              </button>
              <div className="absolute bottom-2 left-2 rounded bg-black/70 px-2 py-1 text-xs text-white">
                {(photo1File!.size / 1024).toFixed(0)} Ko
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => photo1InputRef.current?.click()}
              className="flex aspect-video w-full flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-border bg-muted/50 text-sm text-muted-foreground transition-colors hover:border-primary hover:bg-muted hover:text-foreground"
            >
              <span aria-hidden className="text-2xl">📷</span>
              <span>Cliquer pour ajouter la photo 1</span>
              <span className="text-xs">JPG, PNG, HEIC — compression automatique</span>
            </button>
          )}
          <input ref={photo1InputRef} type="file" accept="image/*" onChange={(e) => handlePhotoChange(e, 1)} className="hidden" />
        </div>

        {/* Photo 2 */}
        <div className="space-y-2">
          <label className="text-xs font-medium text-muted-foreground">
            Photo 2 (obligatoire)
          </label>
          {compressionEnCours ? (
            <div className="flex aspect-video w-full items-center justify-center rounded-lg border-2 border-dashed border-primary/50 bg-primary/5">
              <div className="text-center">
                <div className="mb-2 h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent mx-auto" />
                <p className="text-sm text-muted-foreground">Compression en cours…</p>
              </div>
            </div>
          ) : photo2Preview ? (
            <div className="relative aspect-video overflow-hidden rounded-lg border border-border bg-muted">
              <img src={photo2Preview} alt="Photo 2" className="h-full w-full object-cover" />
              <button
                type="button"
                onClick={() => removePhoto(2)}
                className="absolute right-2 top-2 rounded-full bg-destructive px-2 py-1 text-xs font-medium text-destructive-foreground shadow hover:bg-destructive/90"
              >
                ✕ Retirer
              </button>
              <div className="absolute bottom-2 left-2 rounded bg-black/70 px-2 py-1 text-xs text-white">
                {(photo2File!.size / 1024).toFixed(0)} Ko
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => photo2InputRef.current?.click()}
              className="flex aspect-video w-full flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-border bg-muted/50 text-sm text-muted-foreground transition-colors hover:border-primary hover:bg-muted hover:text-foreground"
            >
              <span aria-hidden className="text-2xl">📷</span>
              <span>Cliquer pour ajouter la photo 2</span>
              <span className="text-xs">JPG, PNG, HEIC — compression automatique</span>
            </button>
          )}
          <input ref={photo2InputRef} type="file" accept="image/*" onChange={(e) => handlePhotoChange(e, 2)} className="hidden" />
        </div>
      </div>

      <div className="rounded-md bg-accent p-3 text-sm text-accent-foreground">
        <p className="font-medium">Vérification par l'équipe Marché Central</p>
        <p className="mt-1 text-xs">
          Après soumission, un employé De-Lect vous appellera dans les 24h pour
          vérifier votre activité et activer la visibilité publique de votre
          boutique.
        </p>
      </div>

      <Button
        type="submit"
        className="w-full"
        disabled={loading || !photo1File || !photo2File || compressionEnCours}
      >
        {loading
          ? "Envoi des photos…"
          : compressionEnCours
            ? "Compression en cours…"
            : !photo1File || !photo2File
              ? "Ajoutez les 2 photos pour continuer"
              : "Créer ma boutique"}
      </Button>

      {error && <p className="text-center text-sm text-destructive font-medium">{error}</p>}
    </form>
  );
}