"use client";

import { useState, useRef, type FormEvent, type ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import { createSupabaseClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Props = { userId: string };

const THEMES_BOUTIQUE = [
  { id: "bordeaux", nom: "Bordeaux (Automobile / Luxe)", couleur: "#800020" },
  { id: "bleu_pro", nom: "Bleu Pro (Électricité / Tech)", couleur: "#1E40AF" },
  { id: "vert", nom: "Vert (BTP / Écologie)", couleur: "#059669" },
  { id: "orange", nom: "Orange (Plomberie / Artisanat)", couleur: "#EA580C" },
  { id: "gris", nom: "Gris (Industrie / Quincaillerie)", couleur: "#4B5563" },
  { id: "noir", nom: "Noir & Or (Prestige)", couleur: "#111827" },
];

const SECTEURS_ACTIVITE = [
  { value: "vente_materiel", label: "Vente de matériel / Produits" },
  { value: "location_voiture", label: "Location de véhicules" },
  { value: "demenagement", label: "Déménagement & Transport" },
  { value: "prestataire_service", label: "Prestataire de service (Plomberie, Électricité, etc.)" },
  { value: "location_salle", label: "Location de salle / Événementiel" },
];

export function BoutiqueForm({ userId }: Props) {
  const router = useRouter();
  const [nomPublic, setNomPublic] = useState("");
  const [adresse, setAdresse] = useState("");
  const [secteurActivite, setSecteurActivite] = useState("vente_materiel"); // NOUVEAU
  const [themeCouleur, setThemeCouleur] = useState("#1E40AF");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [compressionEnCours, setCompressionEnCours] = useState(false);

  const [photo1File, setPhoto1File] = useState<File | null>(null);
  const [photo2File, setPhoto2File] = useState<File | null>(null);
  const [photo1Preview, setPhoto1Preview] = useState<string | null>(null);
  const [photo2Preview, setPhoto2Preview] = useState<string | null>(null);

  const photo1InputRef = useRef<HTMLInputElement>(null);
  const photo2InputRef = useRef<HTMLInputElement>(null);

  async function compresserImage(file: File, maxWidth = 1200, quality = 0.85): Promise<File> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          let width = img.width;
          let height = img.height;
          if (width > maxWidth) { height = (height * maxWidth) / width; width = maxWidth; }
          const canvas = document.createElement("canvas");
          canvas.width = width; canvas.height = height;
          const ctx = canvas.getContext("2d");
          if (!ctx) { reject(new Error("Impossible de créer le canvas")); return; }
          ctx.drawImage(img, 0, 0, width, height);
          canvas.toBlob((blob) => {
            if (!blob) { reject(new Error("Échec de la compression")); return; }
            resolve(new File([blob], file.name.replace(/\.[^.]+$/, ".jpg"), { type: "image/jpeg" }));
          }, "image/jpeg", quality);
        };
        img.onerror = () => reject(new Error("Impossible de charger l'image"));
        img.src = e.target?.result as string;
      };
      reader.onerror = () => reject(new Error("Impossible de lire le fichier"));
      reader.readAsDataURL(file);
    });
  }

  async function handlePhotoChange(e: ChangeEvent<HTMLInputElement>, which: 1 | 2) {
    const file = e.target.files?.[0] ?? null;
    if (!file) return;
    if (!file.type.startsWith("image/")) { setError("Le fichier doit être une image."); return; }
    setError(""); setCompressionEnCours(true);
    try {
      const compressedFile = await compresserImage(file, 1200, 0.85);
      const previewUrl = URL.createObjectURL(compressedFile);
      if (which === 1) { setPhoto1File(compressedFile); setPhoto1Preview(previewUrl); }
      else { setPhoto2File(compressedFile); setPhoto2Preview(previewUrl); }
    } catch (err) { setError("Erreur lors de la compression."); }
    finally { setCompressionEnCours(false); }
  }

  function removePhoto(which: 1 | 2) {
    if (which === 1) {
      if (photo1Preview) URL.revokeObjectURL(photo1Preview);
      setPhoto1File(null); setPhoto1Preview(null);
      if (photo1InputRef.current) photo1InputRef.current.value = "";
    } else {
      if (photo2Preview) URL.revokeObjectURL(photo2Preview);
      setPhoto2File(null); setPhoto2Preview(null);
      if (photo2InputRef.current) photo2InputRef.current.value = "";
    }
  }

  async function uploadPhoto(file: File): Promise<string> {
    const formData = new FormData();
    formData.append("file", file);
    const res = await fetch("/api/vendeur/upload-photo-boutique", { method: "POST", body: formData });
    if (!res.ok) {
      const errorText = await res.text();
      let errorMsg = "Échec de l'upload";
      try { const data = JSON.parse(errorText); errorMsg = data.error ?? errorMsg; } catch (e) { errorMsg = errorText || errorMsg; }
      throw new Error(errorMsg);
    }
    const data = await res.json();
    return data.url;
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError("");
    if (!photo1File || !photo2File) { setError("Veuillez fournir les 2 photos de votre boutique."); return; }
    setLoading(true);

    try {
      const [photo1Url, photo2Url] = await Promise.all([uploadPhoto(photo1File), uploadPhoto(photo2File)]);
      const supabase = createSupabaseClient();

      await supabase.from("utilisateurs").upsert({ id: userId }, { onConflict: "id" });

      // INSERTION AVEC LE SECTEUR ET LE THÈME COULEUR
      const { error: boutiqueError } = await supabase.from("boutiques").insert({
        utilisateur_id: userId,
        nom_public: nomPublic.trim(),
        adresse: adresse.trim() || null,
        secteur_activite: secteurActivite, // <-- NOUVEAU CHAMP
        photo_1_url: photo1Url,
        photo_2_url: photo2Url,
        theme_couleur: themeCouleur,
      });

      if (boutiqueError) { setError(`Erreur boutique : ${boutiqueError.message}`); setLoading(false); return; }

      const { error: userError } = await supabase.from("utilisateurs").update({ boutique_activee: true }).eq("id", userId);
      if (userError) { setError(`Erreur utilisateur : ${userError.message}`); setLoading(false); return; }

      router.push("/profil"); router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur lors de l'upload des photos");
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-6">
      {/* Nom et Adresse */}
      <div className="space-y-4">
        <div className="space-y-2">
          <label htmlFor="nom-public" className="text-sm font-medium">Nom public de la boutique *</label>
          <Input id="nom-public" value={nomPublic} onChange={(e) => setNomPublic(e.target.value)} placeholder="Ex. Électricité Pro Douala" required />
        </div>
        <div className="space-y-2">
          <label htmlFor="adresse" className="text-sm font-medium">Adresse / Localisation</label>
          <Input id="adresse" value={adresse} onChange={(e) => setAdresse(e.target.value)} placeholder="Ex. Akwa, Rue de la Joie, Douala" />
        </div>
        
        {/* NOUVEAU : Sélecteur de Secteur d'activité */}
        <div className="space-y-2">
          <label htmlFor="secteur" className="text-sm font-medium">Secteur d'activité *</label>
          <select 
            id="secteur" 
            value={secteurActivite} 
            onChange={(e) => setSecteurActivite(e.target.value)}
            className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            required
          >
            {SECTEURS_ACTIVITE.map((secteur) => (
              <option key={secteur.value} value={secteur.value}>{secteur.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Sélecteur de Thème */}
      <div className="space-y-3 rounded-xl border border-border/50 bg-muted/30 p-4">
        <label className="text-sm font-bold text-foreground">Identité visuelle de votre boutique</label>
        <p className="text-xs text-muted-foreground">Choisissez la couleur qui représentera votre marque sur votre page vitrine.</p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {THEMES_BOUTIQUE.map((theme) => (
            <button
              key={theme.id}
              type="button"
              onClick={() => setThemeCouleur(theme.couleur)}
              className={`flex items-center gap-2 rounded-lg border-2 p-2 transition-all ${
                themeCouleur === theme.couleur ? "border-primary ring-2 ring-primary/20 scale-[1.02]" : "border-border hover:border-primary/50"
              }`}
            >
              <div className="h-6 w-6 rounded-full shadow-sm" style={{ backgroundColor: theme.couleur }} />
              <span className="text-xs font-medium text-foreground truncate">{theme.nom.split(" (")[0]}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Photos */}
      <div className="space-y-3">
        <div>
          <label className="text-sm font-medium">Photos réelles de votre boutique *</label>
          <p className="mt-1 text-xs text-muted-foreground">Devanture, enseigne, intérieur…</p>
        </div>
        {/* Photo 1 */}
        <div className="space-y-2">
          <label className="text-xs font-medium text-muted-foreground">Photo 1</label>
          {compressionEnCours ? (
            <div className="flex aspect-video w-full items-center justify-center rounded-lg border-2 border-dashed border-primary/50 bg-primary/5">
              <div className="mb-2 h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent mx-auto" />
            </div>
          ) : photo1Preview ? (
            <div className="relative aspect-video overflow-hidden rounded-lg border border-border bg-muted">
              <img src={photo1Preview} alt="Photo 1" className="h-full w-full object-cover" />
              <button type="button" onClick={() => removePhoto(1)} className="absolute right-2 top-2 rounded-full bg-destructive px-2 py-1 text-xs font-medium text-destructive-foreground shadow">✕</button>
            </div>
          ) : (
            <button type="button" onClick={() => photo1InputRef.current?.click()} className="flex aspect-video w-full flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-border bg-muted/50 text-sm text-muted-foreground hover:border-primary hover:bg-muted">
              <span className="text-2xl">📷</span><span>Ajouter la photo 1</span>
            </button>
          )}
          <input ref={photo1InputRef} type="file" accept="image/*" onChange={(e) => handlePhotoChange(e, 1)} className="hidden" />
        </div>
        {/* Photo 2 */}
        <div className="space-y-2">
          <label className="text-xs font-medium text-muted-foreground">Photo 2</label>
          {compressionEnCours ? (
            <div className="flex aspect-video w-full items-center justify-center rounded-lg border-2 border-dashed border-primary/50 bg-primary/5">
              <div className="mb-2 h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent mx-auto" />
            </div>
          ) : photo2Preview ? (
            <div className="relative aspect-video overflow-hidden rounded-lg border border-border bg-muted">
              <img src={photo2Preview} alt="Photo 2" className="h-full w-full object-cover" />
              <button type="button" onClick={() => removePhoto(2)} className="absolute right-2 top-2 rounded-full bg-destructive px-2 py-1 text-xs font-medium text-destructive-foreground shadow">✕</button>
            </div>
          ) : (
            <button type="button" onClick={() => photo2InputRef.current?.click()} className="flex aspect-video w-full flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-border bg-muted/50 text-sm text-muted-foreground hover:border-primary hover:bg-muted">
              <span className="text-2xl"></span><span>Ajouter la photo 2</span>
            </button>
          )}
          <input ref={photo2InputRef} type="file" accept="image/*" onChange={(e) => handlePhotoChange(e, 2)} className="hidden" />
        </div>
      </div>

      <Button type="submit" className="w-full" disabled={loading || !photo1File || !photo2File || compressionEnCours}>
        {loading ? "Envoi en cours…" : "Créer ma boutique"}
      </Button>
      {error && <p className="text-center text-sm text-destructive font-medium">{error}</p>}
    </form>
  );
}