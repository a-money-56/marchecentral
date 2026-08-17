"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createSupabaseClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { tauxMarge, prixVenteCalcule } from "@/lib/marge";

const CATEGORIES = ["Électricité", "BTP", "Plomberie", "Réseaux & Télécom"];

type Props = { userId: string; boutiqueId: string };

export function AnnonceForm({ userId, boutiqueId }: Props) {
  const router = useRouter();
  const [nom, setNom] = useState("");
  const [categorie, setCategorie] = useState(CATEGORIES[0]);
  const [marque, setMarque] = useState("");
  const [prix, setPrix] = useState("");
  const [stock, setStock] = useState("");
  const [description, setDescription] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const prixFournisseur = Number(prix) || 0;
  const marge = tauxMarge(prixFournisseur);
const prixVente = prixVenteCalcule(prixFournisseur);

  function onPhotoChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] ?? null;
    if (file && file.size > 5 * 1024 * 1024) {
      setError("Photo trop lourde (max 5 Mo).");
      setPhoto(null);
      setPreview(null);
      return;
    }
    setError("");
    setPhoto(file);
    setPreview(file ? URL.createObjectURL(file) : null);
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!photo) {
      setError("Ajoutez une photo du produit.");
      return;
    }
    setLoading(true);
    setError("");

    const supabase = createSupabaseClient();
    const bucket = process.env.NEXT_PUBLIC_SUPABASE_STORAGE_BUCKET!;

    // 1. Upload de la photo (chemin isolé par vendeur)
    const ext = photo.name.split(".").pop() ?? "jpg";
    const path = `${userId}/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from(bucket)
      .upload(path, photo, { upsert: false });

    if (uploadError) {
      setError(`Upload photo : ${uploadError.message}`);
      setLoading(false);
      return;
    }

    const { data: publicUrl } = supabase.storage.from(bucket).getPublicUrl(path);

    // 2. Insertion SANS taux_marge ni prix_vente : le trigger SQL les calcule
    const { error: insertError } = await supabase.from("annonces").insert({
      boutique_id: boutiqueId,
      nom_produit: nom.trim(),
      description: description.trim() || null,
      photo_url: publicUrl.publicUrl,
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

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="space-y-2">
        <label className="text-sm font-medium">Photo du produit *</label>
        {preview ? (
          <img
            src={preview}
            alt="Aperçu du produit"
            className="h-40 w-full rounded-md object-cover"
          />
        ) : (
          <div className="flex h-40 items-center justify-center rounded-md border border-dashed border-input text-sm text-muted-foreground">
            PNG, JPG, WEBP — max 5 Mo
          </div>
        )}
        <Input
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={onPhotoChange}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <label htmlFor="nom" className="text-sm font-medium">
            Nom du produit *
          </label>
          <Input
            id="nom"
            value={nom}
            onChange={(e) => setNom(e.target.value)}
            placeholder="Ex. Disjoncteur modulaire 63A"
            required
          />
        </div>
        <div className="space-y-2">
          <label htmlFor="marque" className="text-sm font-medium">
            Marque
          </label>
          <Input
            id="marque"
            value={marque}
            onChange={(e) => setMarque(e.target.value)}
            placeholder="Ex. Schneider Electric"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <label htmlFor="categorie" className="text-sm font-medium">
            Catégorie *
          </label>
          <select
            id="categorie"
            value={categorie}
            onChange={(e) => setCategorie(e.target.value)}
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-2">
          <label htmlFor="stock" className="text-sm font-medium">
            Stock disponible *
          </label>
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
      </div>

      <div className="space-y-2">
        <label htmlFor="prix" className="text-sm font-medium">
          Prix fournisseur (FCFA) — privé *
        </label>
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
            <span className="font-bold">
              {prixVente.toLocaleString("fr-FR")} FCFA
            </span>
          </p>
        )}
      </div>

      <div className="space-y-2">
        <label htmlFor="description" className="text-sm font-medium">
          Description (facultatif)
        </label>
        <textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Ex. Disjoncteur modulaire 4 pôles, 63A, courbe C."
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          rows={3}
        />
      </div>

      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? "Publication…" : "Enregistrer l'annonce"}
      </Button>

      {error && <p className="text-center text-sm text-destructive">{error}</p>}
    </form>
  );
}