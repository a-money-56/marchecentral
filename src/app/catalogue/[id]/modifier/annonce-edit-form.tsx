"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createSupabaseClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { tauxMarge, prixVenteCalcule } from "@/lib/marge";

// LISTE COMPLÈTE DES CATÉGORIES (Identique à la page de création et au menu du site)
const CATEGORIES = [
  "Vêtements & Accessoires", "Électronique grand public", "Sports & Loisirs", "Produits de beauté",
  "Bijoux, Lunettes & Montres", "Maison & Jardin", "Vêtements de sport & Plein air", "Chaussures & Accessoires",
  "Bagages, Sacs, Étuis", "Emballage & Impression", "Parents, Enfants & Jouets", "Hygiène perso & Ménage",
  "Médical & Santé", "Cadeaux & Artisanat", "Animalerie", "Fournitures de bureau", "Machines industrielles",
  "Équipements et machines commerciaux", "Machines pour le Bâtiment & la Construction", "Construction & Immobilier",
  "Meubles", "Lumière & Éclairage", "Électroménager", "Fournitures & Outils auto", "Pièces & Accessoires pour véhicules",
  "Bricolage & Quincaillerie", "Énergies renouvelables", "Équipements & Fournitures Électriques", "Sûreté & sécurité",
  "Manutention", "Instrument & Équipement de test", "Transmission d'énergie", "Composants électroniques",
  "Véhicules et transport", "Agriculture, Aliments & Boissons", "Matières premières", "Services de fabrication", "Services"
];

type Annonce = {
  id: string;
  nom_produit: string;
  description: string | null;
  photo_url: string | null;
  categorie: string;
  marque: string | null;
  prix_fournisseur: number;
  stock_quantite: number;
};

type Props = { annonce: Annonce; userId: string };

export function AnnonceEditForm({ annonce, userId }: Props) {
  const router = useRouter();
  const [nom, setNom] = useState(annonce.nom_produit);
  const [categorie, setCategorie] = useState(annonce.categorie);
  const [marque, setMarque] = useState(annonce.marque ?? "");
  const [prix, setPrix] = useState(String(annonce.prix_fournisseur));
  const [stock, setStock] = useState(String(annonce.stock_quantite));
  const [description, setDescription] = useState(annonce.description ?? "");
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
    setLoading(true);
    setError("");

    const supabase = createSupabaseClient();
    const bucket = process.env.NEXT_PUBLIC_SUPABASE_STORAGE_BUCKET!;

    let photoUrl = annonce.photo_url;
    if (photo) {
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
      photoUrl = supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl;
    }

    const { error: updateError } = await supabase
      .from("annonces")
      .update({
        nom_produit: nom.trim(),
        description: description.trim() || null,
        photo_url: photoUrl,
        categorie,
        marque: marque.trim() || null,
        prix_fournisseur: prixFournisseur,
        stock_quantite: Number(stock) || 0,
      })
      .eq("id", annonce.id);

    if (updateError) {
      setError(`Modification : ${updateError.message}`);
      setLoading(false);
      return;
    }

    router.push("/catalogue");
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="space-y-2">
        <label className="text-sm font-medium">Photo du produit</label>
        <img
          src={preview ?? annonce.photo_url ?? ""}
          alt="Photo du produit"
          className="h-40 w-full rounded-md object-cover"
        />
        <Input
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={onPhotoChange}
          className="text-base touch-manipulation"
        />
        <p className="text-xs text-muted-foreground">
          Laissez vide pour conserver la photo actuelle.
        </p>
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
            required 
            className="text-base touch-manipulation"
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
            className="text-base touch-manipulation"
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
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-base touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
            required
            className="text-base touch-manipulation"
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
          required
          className="text-base touch-manipulation"
        />
        {prixFournisseur > 0 && (
          <p className="rounded-md bg-accent p-2 text-sm text-accent-foreground">
            Marge appliquée : +{Math.round(marge * 100)}% → Prix public affiché :{" "}
            <span className="font-bold">{prixVente.toLocaleString("fr-FR")} FCFA</span>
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
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-base touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          rows={3}
        />
      </div>

      <Button type="submit" className="w-full touch-manipulation" disabled={loading}>
        {loading ? "Enregistrement…" : "Enregistrer les modifications"}
      </Button>

      {error && <p className="text-center text-sm text-destructive">{error}</p>}
    </form>
  );
}