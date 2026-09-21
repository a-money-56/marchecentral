"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createSupabaseClient } from "@/lib/supabase/client";
import { PublicHeader } from "@/components/public-header";
import { PublicFooter } from "@/components/public-footer";
import Image from "next/image";
import { Upload, X, Plus } from "lucide-react";

type Caracteristique = { label: string; valeur: string };

export default function NouvelleVehiculePage() {
  const router = useRouter();
  const supabase = createSupabaseClient();
  
  const [typeVendeur, setTypeVendeur] = useState<"vendeur" | "loueur">("vendeur");
  const [nom, setNom] = useState("");
  const [sousTitre, setSousTitre] = useState("");
  const [prix, setPrix] = useState("");
  const [garantie, setGarantie] = useState("");
  const [disponibilite, setDisponibilite] = useState("En stock");
  const [caracteristiques, setCaracteristiques] = useState<Caracteristique[]>([
    { label: "Puissance moteur", valeur: "" },
    { label: "Énergie", valeur: "" },
    { label: "Transmission", valeur: "" },
    { label: "Nombre de places", valeur: "" },
    { label: "Nombre de portes", valeur: "" },
    { label: "Type de carrosserie", valeur: "" },
  ]);
  const [pointsForts, setPointsForts] = useState<string[]>(["", "", ""]);
  const [photos, setPhotos] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    setPhotos((prev) => [...prev, ...files].slice(0, 10)); // Max 10 photos
    
    // Créer les previews
    const newPreviews = files.map((file) => URL.createObjectURL(file));
    setPreviews((prev) => [...prev, ...newPreviews].slice(0, 10));
  };

  const removePhoto = (index: number) => {
    setPhotos((prev) => prev.filter((_, i) => i !== index));
    setPreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const updateCaracteristique = (index: number, valeur: string) => {
    setCaracteristiques((prev) =>
      prev.map((carac, i) => (i === index ? { ...carac, valeur } : carac))
    );
  };

  const addCaracteristique = () => {
    setCaracteristiques((prev) => [...prev, { label: "", valeur: "" }]);
  };

  const removeCaracteristique = (index: number) => {
    setCaracteristiques((prev) => prev.filter((_, i) => i !== index));
  };

  const updatePointFort = (index: number, valeur: string) => {
    setPointsForts((prev) => prev.map((p, i) => (i === index ? valeur : p)));
  };

  const addPointFort = () => {
    setPointsForts((prev) => [...prev, ""]);
  };

  const removePointFort = (index: number) => {
    setPointsForts((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      // Récupérer l'utilisateur connecté
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setError("Vous devez être connecté pour ajouter un véhicule.");
        setLoading(false);
        return;
      }

      // Récupérer la boutique de l'utilisateur
      const { data: boutique } = await supabase
        .from("boutiques")
        .select("id")
        .eq("utilisateur_id", user.id)
        .single();

      if (!boutique) {
        setError("Vous n'avez pas encore créé de boutique.");
        setLoading(false);
        return;
      }

      // Upload des photos vers Supabase Storage
      const photoUrls: string[] = [];
      for (const photo of photos) {
        const fileExt = photo.name.split(".").pop();
        const fileName = `${user.id}/${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
        
        const { error: uploadError } = await supabase.storage
          .from("annonces-photos")
          .upload(fileName, photo);

        if (uploadError) {
          throw new Error(`Erreur upload photo: ${uploadError.message}`);
        }

        const { data: publicUrl } = supabase.storage
          .from("annonces-photos")
          .getPublicUrl(fileName);

        photoUrls.push(publicUrl.publicUrl);
      }

      // Créer l'annonce
      const { error: insertError } = await supabase.from("annonces").insert({
        boutique_id: boutique.id,
        nom_produit: nom,
        description: JSON.stringify({
          sous_titre: sousTitre,
          photos: photoUrls,
          caracteristiques: caracteristiques.filter((c) => c.valeur.trim()),
          points_forts: pointsForts.filter((p) => p.trim()),
          garantie,
          disponibilite,
          type_vendeur: typeVendeur,
        }),
        photo_url: photoUrls[0] || null,
        photos: photoUrls,
        categorie: typeVendeur === "vendeur" ? "Véhicules à vendre" : "Véhicules à louer",
        prix_fournisseur: Number(prix) || 0,
        stock_quantite: 1,
        disponible: true,
        visible: true,
      });

      if (insertError) {
        throw new Error(`Erreur création annonce: ${insertError.message}`);
      }

      router.push("/catalogue");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Une erreur est survenue");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <PublicHeader />
      
      <main className="flex-1 mx-auto w-full max-w-4xl px-4 py-8">
        <div className="bg-white border-2 border-slate-200 p-6 sm:p-8">
          <h1 className="text-3xl font-black text-slate-900 mb-2">
            Ajouter un véhicule
          </h1>
          <p className="text-sm text-slate-600 mb-6">
            Remplissez les informations de votre véhicule. Les champs marqués * sont obligatoires.
          </p>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Type de vendeur */}
            <div>
              <label className="block text-sm font-bold text-slate-900 mb-2">
                Type d'offre *
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setTypeVendeur("vendeur")}
                  className={`p-4 border-2 rounded-lg font-semibold transition-all ${
                    typeVendeur === "vendeur"
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-slate-200 hover:border-slate-400"
                  }`}
                >
                  <div className="text-lg mb-1"></div>
                  <div>Vendeur</div>
                  <div className="text-xs text-slate-500 mt-1">Vente de véhicules</div>
                </button>
                <button
                  type="button"
                  onClick={() => setTypeVendeur("loueur")}
                  className={`p-4 border-2 rounded-lg font-semibold transition-all ${
                    typeVendeur === "loueur"
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-slate-200 hover:border-slate-400"
                  }`}
                >
                  <div className="text-lg mb-1">🔑</div>
                  <div>Loueur</div>
                  <div className="text-xs text-slate-500 mt-1">Location de véhicules</div>
                </button>
              </div>
            </div>

            {/* Nom du véhicule */}
            <div>
              <label className="block text-sm font-bold text-slate-900 mb-2">
                Nom du véhicule *
              </label>
              <input
                type="text"
                value={nom}
                onChange={(e) => setNom(e.target.value)}
                placeholder="Ex. HAVAL H9, TANK 300, Toyota Hilux..."
                required
                className="w-full border-2 border-slate-200 px-4 py-3 focus:border-primary focus:outline-none transition-colors"
              />
            </div>

            {/* Sous-titre */}
            <div>
              <label className="block text-sm font-bold text-slate-900 mb-2">
                Sous-titre / Description courte
              </label>
              <input
                type="text"
                value={sousTitre}
                onChange={(e) => setSousTitre(e.target.value)}
                placeholder="Ex. SUV Premium 7 places — Lander Luxe"
                className="w-full border-2 border-slate-200 px-4 py-3 focus:border-primary focus:outline-none transition-colors"
              />
            </div>

            {/* Prix */}
            <div>
              <label className="block text-sm font-bold text-slate-900 mb-2">
                Prix {typeVendeur === "vendeur" ? "de vente" : "de location"} (FCFA) *
              </label>
              <input
                type="number"
                value={prix}
                onChange={(e) => setPrix(e.target.value)}
                placeholder={typeVendeur === "vendeur" ? "Ex. 25000000" : "Ex. 50000 (par jour)"}
                required
                className="w-full border-2 border-slate-200 px-4 py-3 focus:border-primary focus:outline-none transition-colors"
              />
            </div>

            {/* Garantie */}
            <div>
              <label className="block text-sm font-bold text-slate-900 mb-2">
                Garantie
              </label>
              <input
                type="text"
                value={garantie}
                onChange={(e) => setGarantie(e.target.value)}
                placeholder="Ex. 5 ans / 150 000 km"
                className="w-full border-2 border-slate-200 px-4 py-3 focus:border-primary focus:outline-none transition-colors"
              />
            </div>

            {/* Disponibilité */}
            <div>
              <label className="block text-sm font-bold text-slate-900 mb-2">
                Disponibilité
              </label>
              <select
                value={disponibilite}
                onChange={(e) => setDisponibilite(e.target.value)}
                className="w-full border-2 border-slate-200 px-4 py-3 focus:border-primary focus:outline-none transition-colors"
              >
                <option value="En stock">En stock</option>
                <option value="Sur commande">Sur commande</option>
                <option value="Disponible immédiatement">Disponible immédiatement</option>
                <option value="Sur réservation">Sur réservation</option>
              </select>
            </div>

            {/* Caractéristiques techniques */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <label className="block text-sm font-bold text-slate-900">
                  Caractéristiques techniques
                </label>
                <button
                  type="button"
                  onClick={addCaracteristique}
                  className="flex items-center gap-1 text-xs font-semibold text-primary hover:text-primary/80"
                >
                  <Plus className="h-4 w-4" />
                  Ajouter
                </button>
              </div>
              <div className="space-y-2">
                {caracteristiques.map((carac, index) => (
                  <div key={index} className="flex gap-2">
                    <input
                      type="text"
                      value={carac.label}
                      onChange={(e) => {
                        const newCaracs = [...caracteristiques];
                        newCaracs[index] = { ...carac, label: e.target.value };
                        setCaracteristiques(newCaracs);
                      }}
                      placeholder="Label (ex. Puissance moteur)"
                      className="flex-1 border-2 border-slate-200 px-3 py-2 text-sm focus:border-primary focus:outline-none"
                    />
                    <input
                      type="text"
                      value={carac.valeur}
                      onChange={(e) => updateCaracteristique(index, e.target.value)}
                      placeholder="Valeur (ex. 218 CH)"
                      className="flex-1 border-2 border-slate-200 px-3 py-2 text-sm focus:border-primary focus:outline-none"
                    />
                    {caracteristiques.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeCaracteristique(index)}
                        className="p-2 text-red-500 hover:bg-red-50"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Points forts */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <label className="block text-sm font-bold text-slate-900">
                  Points forts
                </label>
                <button
                  type="button"
                  onClick={addPointFort}
                  className="flex items-center gap-1 text-xs font-semibold text-primary hover:text-primary/80"
                >
                  <Plus className="h-4 w-4" />
                  Ajouter
                </button>
              </div>
              <div className="space-y-2">
                {pointsForts.map((point, index) => (
                  <div key={index} className="flex gap-2">
                    <input
                      type="text"
                      value={point}
                      onChange={(e) => updatePointFort(index, e.target.value)}
                      placeholder={`Point fort ${index + 1} (ex. Design imposant et élégant)`}
                      className="flex-1 border-2 border-slate-200 px-3 py-2 text-sm focus:border-primary focus:outline-none"
                    />
                    {pointsForts.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removePointFort(index)}
                        className="p-2 text-red-500 hover:bg-red-50"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Photos */}
            <div>
              <label className="block text-sm font-bold text-slate-900 mb-2">
                Photos du véhicule *
              </label>
              <div className="border-2 border-dashed border-slate-300 rounded-lg p-6 text-center hover:border-primary transition-colors">
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handlePhotoChange}
                  className="hidden"
                  id="photo-upload"
                />
                <label htmlFor="photo-upload" className="cursor-pointer">
                  <Upload className="h-12 w-12 mx-auto text-slate-400 mb-2" />
                  <p className="text-sm font-semibold text-slate-700">
                    Cliquez pour ajouter des photos
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    Jusqu'à 10 photos (JPG, PNG, WEBP)
                  </p>
                </label>
              </div>
              {previews.length > 0 && (
                <div className="grid grid-cols-4 gap-2 mt-4">
                  {previews.map((preview, index) => (
                    <div key={index} className="relative aspect-square">
                      <Image
                        src={preview}
                        alt={`Photo ${index + 1}`}
                        fill
                        className="object-cover rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={() => removePhoto(index)}
                        className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full hover:bg-red-600"
                      >
                        <X className="h-3 w-3" />
                      </button>
                      {index === 0 && (
                        <div className="absolute bottom-1 left-1 bg-primary text-white text-[10px] px-2 py-0.5 rounded font-semibold">
                          Principale
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Message d'erreur */}
            {error && (
              <div className="bg-red-50 border-2 border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            {/* Bouton de soumission */}
            <button
              type="submit"
              disabled={loading || photos.length === 0}
              className="w-full bg-primary hover:bg-primary/90 text-white font-bold py-4 px-6 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Publication en cours..." : "Publier le véhicule"}
            </button>
          </form>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}