"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createSupabaseClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sparkles, Loader2 } from "lucide-react"; // <-- Ajout des icônes professionnelles
import { tauxMarge, prixVenteCalcule } from "@/lib/marge";
import { CATEGORIES } from "@/lib/categories";

type Props = { userId: string; boutiqueId: string };

export function AnnonceForm({ userId, boutiqueId }: Props) {
  const router = useRouter();
  const [nom, setNom] = useState("");
  const [categorie, setCategorie] = useState(CATEGORIES[0]);
  const [marque, setMarque] = useState("");
  const [prix, setPrix] = useState("");
  const [stock, setStock] = useState("");
  const [description, setDescription] = useState("");

  // États pour la photo
  const [photoOriginale, setPhotoOriginale] = useState<File | null>(null);
  const [previewOriginale, setPreviewOriginale] = useState<string | null>(null);
  const [photoNettoyee, setPhotoNettoyee] = useState<Blob | null>(null);
  const [previewNettoyee, setPreviewNettoyee] = useState<string | null>(null);
  const [utiliserNettoyee, setUtiliserNettoyee] = useState(true);
  const [nettoyageEnCours, setNettoyageEnCours] = useState(false);
  const [erreurNettoyage, setErreurNettoyage] = useState<string | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  
  // État pour l'IA
  const [isGenerating, setIsGenerating] = useState(false);

  const [photosSup, setPhotosSup] = useState<File[]>([]);

  // --- FONCTION IA ---
  async function genererFicheIA() {
    if (!nom.trim()) {
      setError("Veuillez d'abord saisir un nom de produit.");
      return;
    }

    setIsGenerating(true);
    setError("");

    try {
      const response = await fetch("/api/ia/generer-fiche", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nomProduit: nom,
          marqueSaisie: marque,
          categorieSaisie: categorie,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Erreur lors de la génération");
      }

      // Remplissage silencieux et professionnel des champs
      if (data.marque && !marque) setMarque(data.marque);
      if (data.categorie) {
        // On essaie de matcher la catégorie proposée avec nos catégories existantes
        const catMatch = CATEGORIES.find(c => c.toLowerCase().includes(data.categorie.toLowerCase()));
        setCategorie(catMatch || data.categorie);
      }
      if (data.description) setDescription(data.description);
      if (data.caracteristiques) {
        setDescription(prev => prev ? `${prev}\n\nCaractéristiques :\n${data.caracteristiques}` : `Caractéristiques :\n${data.caracteristiques}`);
      }

    } catch (err) {
      console.error("Erreur IA:", err);
      setError(err instanceof Error ? err.message : "Échec de l'assistant IA");
    } finally {
      setIsGenerating(false);
    }
  }
  // -------------------

  async function nettoyerPhoto(file: File) {
    setNettoyageEnCours(true);
    setErreurNettoyage(null);
    setPhotoNettoyee(null);
    setPreviewNettoyee(null);

    try {
      const formData = new FormData();
      formData.append("file", file);
      const response = await fetch("/api/nettoyer-photo", { method: "POST", body: formData });
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Erreur inconnue");
      }
      const blob = await response.blob();
      setPhotoNettoyee(blob);
      setPreviewNettoyee(URL.createObjectURL(blob));
    } catch (err) {
      setErreurNettoyage(err instanceof Error ? err.message : "Erreur lors du nettoyage");
    } finally {
      setNettoyageEnCours(false);
    }
  }

  function onPhotoChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] ?? null;
    if (!file) {
      setPhotoOriginale(null); setPreviewOriginale(null); setPhotoNettoyee(null); setPreviewNettoyee(null); setErreurNettoyage(null);
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Photo trop lourde (max 5 Mo).");
      return;
    }
    setError("");
    setPhotoOriginale(file);
    setPreviewOriginale(URL.createObjectURL(file));
    nettoyerPhoto(file);
  }

  function supprimerPhoto() {
    setPhotoOriginale(null); setPreviewOriginale(null); setPhotoNettoyee(null); setPreviewNettoyee(null); setErreurNettoyage(null);
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    const photoFinale = utiliserNettoyee && photoNettoyee ? photoNettoyee : photoOriginale;

    if (!photoFinale) {
      setError("Ajoutez une photo du produit.");
      return;
    }

    setLoading(true);
    setError("");
    const supabase = createSupabaseClient();
    const bucket = process.env.NEXT_PUBLIC_SUPABASE_STORAGE_BUCKET!;

    const ext = photoOriginale?.name.split(".").pop() ?? "jpg";
    const suffix = utiliserNettoyee && photoNettoyee ? "-clean" : "";
    const path = `${userId}/${Date.now()}-${Math.random().toString(36).slice(2)}${suffix}.${ext}`;

    const { error: uploadError } = await supabase.storage.from(bucket).upload(path, photoFinale, { upsert: false });
    if (uploadError) {
      setError(`Upload photo : ${uploadError.message}`);
      setLoading(false);
      return;
    }

    const { data: publicUrl } = supabase.storage.from(bucket).getPublicUrl(path);
    const urlsSup: string[] = [];
    
    for (const file of photosSup) {
      const extSup = file.name.split(".").pop() ?? "jpg";
      const pathSup = `${userId}/${Date.now()}-${Math.random().toString(36).slice(2)}-sup.${extSup}`;
      const { error: upErr } = await supabase.storage.from(bucket).upload(pathSup, file, { upsert: false });
      if (upErr) {
        setError(`Upload photo supplémentaire : ${upErr.message}`);
        setLoading(false);
        return;
      }
      urlsSup.push(supabase.storage.from(bucket).getPublicUrl(pathSup).data.publicUrl);
    }

    const prixFournisseur = Number(prix) || 0;
    const { error: insertError } = await supabase.from("annonces").insert({
      boutique_id: boutiqueId,
      nom_produit: nom.trim(),
      description: description.trim() || null,
      photo_url: publicUrl.publicUrl,
      photos: [publicUrl.publicUrl, ...urlsSup],
      categorie,
      marque: marque.trim() || null,
      prix_fournisseur: prixFournisseur,
      stock_quantite: Number(stock) || 0,
    });

    if (insertError) {
      setError(`Création annonce : ${insertError.message}`);
      setLoading(false);
      return;
    }

    router.push("/catalogue");
    router.refresh();
  }

  const prixFournisseur = Number(prix) || 0;
  const marge = tauxMarge(prixFournisseur);
  const prixVente = prixVenteCalcule(prixFournisseur);

  return (
    <form onSubmit={submit} className="space-y-6">
      
      {/* --- BLOC ASSISTANT IA (Discret et Professionnel) --- */}
      <div className="rounded-lg border border-blue-200 bg-blue-50/50 p-4">
        <div className="flex items-start gap-3">
          <Sparkles className="h-5 w-5 text-blue-600 mt-0.5 shrink-0" />
          <div className="flex-1">
            <h3 className="text-sm font-semibold text-slate-900">Assistant de saisie IA</h3>
            <p className="text-xs text-slate-600 mt-1">
              Saisissez le nom du produit ci-dessous, puis cliquez sur "Générer la fiche". L'IA remplira automatiquement la marque, la catégorie et une description technique professionnelle.
            </p>
          </div>
        </div>
      </div>

      {/* Section photo (inchangée, déjà optimale) */}
      <div className="space-y-2">
        <label className="text-sm font-medium">Photo du produit *</label>
        {previewOriginale ? (
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="relative">
                <p className="mb-2 text-xs font-medium text-muted-foreground">Originale</p>
                <div className="relative aspect-square overflow-hidden rounded-md border border-border">
                  <img src={previewOriginale} alt="Photo originale" className="h-full w-full object-cover" />
                  <button type="button" onClick={supprimerPhoto} title="Supprimer" className="absolute top-2 left-2 flex h-8 w-8 items-center justify-center rounded-full bg-red-500 text-white shadow-md hover:bg-red-600 transition-colors">✕</button>
                </div>
                <label className="mt-2 flex cursor-pointer items-center gap-2 text-sm">
                  <input type="radio" name="photo-version" checked={!utiliserNettoyee} onChange={() => setUtiliserNettoyee(false)} className="h-4 w-4" />
                  <span>Utiliser cette version</span>
                </label>
              </div>
              <div className="relative">
                <p className="mb-2 text-xs font-medium text-muted-foreground">Nettoyée (fond supprimé)</p>
                <div className="relative aspect-square overflow-hidden rounded-md border border-border">
                  {nettoyageEnCours ? (
                    <div className="flex h-full w-full items-center justify-center bg-muted">
                      <div className="text-center">
                        <div className="mx-auto mb-2 h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
                        <p className="text-xs text-muted-foreground">Nettoyage en cours…</p>
                      </div>
                    </div>
                  ) : previewNettoyee ? (
                    <img src={previewNettoyee} alt="Photo nettoyée" className="h-full w-full object-cover" />
                  ) : erreurNettoyage ? (
                    <div className="flex h-full w-full items-center justify-center bg-red-50 p-4">
                      <p className="text-center text-xs text-red-600">{erreurNettoyage}</p>
                    </div>
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-muted">
                      <p className="text-xs text-muted-foreground">Aucune version nettoyée</p>
                    </div>
                  )}
                </div>
                <label className="mt-2 flex cursor-pointer items-center gap-2 text-sm">
                  <input type="radio" name="photo-version" checked={utiliserNettoyee} onChange={() => setUtiliserNettoyee(true)} disabled={!previewNettoyee} className="h-4 w-4" />
                  <span>Utiliser cette version</span>
                </label>
              </div>
            </div>
          </div>
        ) : (
          <label className="flex aspect-square cursor-pointer flex-col items-center justify-center rounded-md border-2 border-dashed border-input bg-muted/50 hover:bg-muted transition-colors">
            <div className="text-center">
              <svg className="mx-auto h-12 w-12 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <p className="mt-2 text-sm font-medium text-muted-foreground">Cliquez pour uploader une photo</p>
              <p className="mt-1 text-xs text-muted-foreground">PNG, JPG, WEBP — max 5 Mo</p>
            </div>
            <input type="file" accept="image/png,image/jpeg,image/webp" onChange={onPhotoChange} className="hidden" />
          </label>
        )}
      </div>

      {/* Photos supplémentaires */}
      <div className="space-y-2">
        <label className="text-sm font-medium">Photos supplémentaires ({photosSup.length}/3) — facultatif</label>
        <div className="grid grid-cols-3 gap-2">
          {photosSup.map((f, i) => (
            <div key={`${f.name}-${i}`} className="relative aspect-square overflow-hidden rounded-md border border-border">
              <img src={URL.createObjectURL(f)} alt={`Photo supplémentaire ${i + 1}`} className="h-full w-full object-cover" />
              <button type="button" onClick={() => setPhotosSup((prev) => prev.filter((_, j) => j !== i))} className="absolute left-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-red-500 text-xs text-white shadow">✕</button>
            </div>
          ))}
          {photosSup.length < 3 && (
            <label className="flex aspect-square cursor-pointer flex-col items-center justify-center rounded-md border-2 border-dashed border-input bg-muted/50 text-center transition-colors hover:bg-muted">
              <span className="text-2xl text-muted-foreground">+</span>
              <span className="px-1 text-[10px] text-muted-foreground">Ajouter</span>
              <input type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={(e) => {
                const files = Array.from(e.target.files ?? []);
                setPhotosSup((prev) => [...prev, ...files].slice(0, 3));
                e.target.value = "";
              }} />
            </label>
          )}
        </div>
      </div>

      {/* CHAMPS DE SAISIE AVEC BOUTON IA */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label htmlFor="nom" className="text-sm font-medium">Nom du produit *</label>
          <Button 
            type="button" 
            variant="outline" 
            size="sm" 
            onClick={genererFicheIA}
            disabled={isGenerating || !nom.trim()}
            className="h-8 gap-1.5 text-xs font-medium border-blue-200 text-blue-700 hover:bg-blue-50 hover:text-blue-800"
          >
            {isGenerating ? (
              <><Loader2 className="h-3.5 w-3.5 animate-spin" /> Analyse en cours...</>
            ) : (
              <><Sparkles className="h-3.5 w-3.5" /> Générer la fiche avec l'IA</>
            )}
          </Button>
        </div>
        <Input
          id="nom"
          value={nom}
          onChange={(e) => setNom(e.target.value)}
          placeholder="Ex. Smartphone Samsung Galaxy A54, Chaise de bureau ergonomique..."
          required
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <label htmlFor="marque" className="text-sm font-medium">Marque</label>
          <Input
            id="marque"
            value={marque}
            onChange={(e) => setMarque(e.target.value)}
            placeholder="Ex. Samsung, Generic, Schneider..."
          />
        </div>
        <div className="space-y-2">
          <label htmlFor="categorie" className="text-sm font-medium">Catégorie *</label>
          <select
            id="categorie"
            value={categorie}
            onChange={(e) => setCategorie(e.target.value)}
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-2">
        <label htmlFor="description" className="text-sm font-medium">Description technique (facultatif)</label>
        <textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="L'IA peut remplir ce champ automatiquement. Décrivez l'état, les spécificités et l'usage du produit."
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm font-mono text-sm leading-relaxed"
          rows={5}
        />
        <p className="text-xs text-muted-foreground">
          Astuce : Utilisez des sauts de ligne et des tirets (-) pour une meilleure lisibilité.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <label htmlFor="stock" className="text-sm font-medium">Stock disponible *</label>
          <Input
            id="stock"
            type="number"
            min={0}
            value={stock}
            onChange={(e) => setStock(e.target.value)}
            placeholder="Ex. 50"
            required
          />
        </div>
        <div className="space-y-2">
          <label htmlFor="prix" className="text-sm font-medium">Prix fournisseur (FCFA) — privé *</label>
          <Input
            id="prix"
            type="number"
            min={1}
            value={prix}
            onChange={(e) => setPrix(e.target.value)}
            placeholder="Ex. 13846"
            required
          />
          {prixFournisseur > 0 && (
            <p className="rounded-md bg-accent p-2 text-sm text-accent-foreground">
              Marge appliquée : +{Math.round(marge * 100)}% → Prix public affiché :{" "}
              <span className="font-bold">{prixVente.toLocaleString("fr-FR")} FCFA</span>
            </p>
          )}
        </div>
      </div>

      <Button type="submit" className="w-full mt-4" disabled={loading || isGenerating}>
        {loading ? "Publication en cours…" : "Enregistrer l'annonce"}
      </Button>

      {error && <p className="text-center text-sm text-destructive">{error}</p>}
    </form>
  );
}