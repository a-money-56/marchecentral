"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createSupabaseClient } from "@/lib/supabase/client";
import { PublicHeader } from "@/components/public-header";
import { PublicFooter } from "@/components/public-footer";
import Image from "next/image";
import { Upload, X, Plus } from "lucide-react";

type Competence = { label: string; niveau: "Débutant" | "Intermédiaire" | "Avancé" | "Expert" };

export default function NouveauServicePage() {
  const router = useRouter();
  const supabase = createSupabaseClient();

  const [nomPrestataire, setNomPrestataire] = useState("");
  const [specialite, setSpecialite] = useState("");
  const [anneesExperience, setAnneesExperience] = useState("");
  const [zoneIntervention, setZoneIntervention] = useState("");
  const [tarifBase, setTarifBase] = useState("");
  const [descriptionTexte, setDescriptionTexte] = useState("");
  
  const [competences, setCompetences] = useState<Competence[]>([{ label: "", niveau: "Intermédiaire" }]);
  const [certifications, setCertifications] = useState<string[]>([""]);
  const [pointsForts, setPointsForts] = useState<string[]>([""]);
  
  const [photos, setPhotos] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    setPhotos((prev) => [...prev, ...files].slice(0, 10));
    const newPreviews = files.map((file) => URL.createObjectURL(file));
    setPreviews((prev) => [...prev, ...newPreviews].slice(0, 10));
  };

  const removePhoto = (index: number) => {
    setPhotos((prev) => prev.filter((_, i) => i !== index));
    setPreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const updateCompetence = (index: number, field: keyof Competence, value: string) => {
    setCompetences((prev) => prev.map((c, i) => (i === index ? { ...c, [field]: value } : c)));
  };
  const addCompetence = () => setCompetences((prev) => [...prev, { label: "", niveau: "Intermédiaire" }]);
  const removeCompetence = (index: number) => setCompetences((prev) => prev.filter((_, i) => i !== index));

  const updateCertification = (index: number, value: string) => {
    setCertifications((prev) => prev.map((c, i) => (i === index ? value : c)));
  };
  const addCertification = () => setCertifications((prev) => [...prev, ""]);
  const removeCertification = (index: number) => setCertifications((prev) => prev.filter((_, i) => i !== index));

  const updatePointFort = (index: number, value: string) => {
    setPointsForts((prev) => prev.map((p, i) => (i === index ? value : p)));
  };
  const addPointFort = () => setPointsForts((prev) => [...prev, ""]);
  const removePointFort = (index: number) => setPointsForts((prev) => prev.filter((_, i) => i !== index));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Vous devez être connecté.");

      const { data: boutique } = await supabase.from("boutiques").select("id").eq("utilisateur_id", user.id).single();
      if (!boutique) throw new Error("Vous n'avez pas encore créé de boutique.");

      const photoUrls: string[] = [];
      for (const photo of photos) {
        const fileExt = photo.name.split(".").pop();
        const fileName = `${user.id}/${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
        const { error: uploadError } = await supabase.storage.from("annonces-photos").upload(fileName, photo);
        if (uploadError) throw new Error(`Erreur upload: ${uploadError.message}`);
        const { data: publicUrl } = supabase.storage.from("annonces-photos").getPublicUrl(fileName);
        photoUrls.push(publicUrl.publicUrl);
      }

      const detailsJSON = JSON.stringify({
        type: "prestataire",
        nom_prestataire: nomPrestataire,
        specialite,
        annees_experience: Number(anneesExperience) || 0,
        zone_intervention: zoneIntervention,
        tarif_base: tarifBase,
        description_texte: descriptionTexte,
        competences: competences.filter((c) => c.label.trim()),
        certifications: certifications.filter((c) => c.trim()),
        points_forts: pointsForts.filter((p) => p.trim()),
        photos_realisations: photoUrls,
      });

      const { error: insertError } = await supabase.from("annonces").insert({
        boutique_id: boutique.id,
        nom_produit: `${specialite} - ${nomPrestataire}`,
        description: detailsJSON,
        photo_url: photoUrls[0] || null,
        photos: photoUrls,
        categorie: "Services",
        prix_fournisseur: 0,
        prix_vente: 0,
        stock_quantite: 1,
        disponible: true,
        visible: true,
      });

      if (insertError) throw new Error(`Erreur création: ${insertError.message}`);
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
          <h1 className="text-3xl font-black text-slate-900 mb-2">Ajouter un service</h1>
          <p className="text-sm text-slate-600 mb-6">Présentez votre expertise. Les champs marqués * sont obligatoires.</p>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold text-slate-900 mb-2">Nom du prestataire / Entreprise *</label>
                <input type="text" value={nomPrestataire} onChange={(e) => setNomPrestataire(e.target.value)} required className="w-full border-2 border-slate-200 px-4 py-3 focus:border-primary focus:outline-none" />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-900 mb-2">Spécialité principale *</label>
                <input type="text" value={specialite} onChange={(e) => setSpecialite(e.target.value)} placeholder="Ex. Carreleur, Plombier..." required className="w-full border-2 border-slate-200 px-4 py-3 focus:border-primary focus:outline-none" />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-bold text-slate-900 mb-2">Années d'expérience *</label>
                <input type="number" value={anneesExperience} onChange={(e) => setAnneesExperience(e.target.value)} required className="w-full border-2 border-slate-200 px-4 py-3 focus:border-primary focus:outline-none" />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-bold text-slate-900 mb-2">Zone d'intervention *</label>
                <input type="text" value={zoneIntervention} onChange={(e) => setZoneIntervention(e.target.value)} placeholder="Ex. Douala et périphérie" required className="w-full border-2 border-slate-200 px-4 py-3 focus:border-primary focus:outline-none" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-900 mb-2">Tarif indicatif *</label>
              <input type="text" value={tarifBase} onChange={(e) => setTarifBase(e.target.value)} placeholder="Ex. À partir de 8 000 FCFA/m²" required className="w-full border-2 border-slate-200 px-4 py-3 focus:border-primary focus:outline-none" />
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-900 mb-2">Description détaillée *</label>
              <textarea value={descriptionTexte} onChange={(e) => setDescriptionTexte(e.target.value)} rows={4} required className="w-full border-2 border-slate-200 px-4 py-3 focus:border-primary focus:outline-none" />
            </div>

            {/* Compétences */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <label className="block text-sm font-bold text-slate-900">Compétences</label>
                <button type="button" onClick={addCompetence} className="flex items-center gap-1 text-xs font-semibold text-primary hover:text-primary/80"><Plus className="h-4 w-4" /> Ajouter</button>
              </div>
              <div className="space-y-2">
                {competences.map((comp, index) => (
                  <div key={index} className="flex gap-2">
                    <input type="text" value={comp.label} onChange={(e) => updateCompetence(index, "label", e.target.value)} placeholder="Compétence (ex. Pose de faïence)" className="flex-1 border-2 border-slate-200 px-3 py-2 text-sm focus:border-primary focus:outline-none" />
                    <select value={comp.niveau} onChange={(e) => updateCompetence(index, "niveau", e.target.value)} className="border-2 border-slate-200 px-3 py-2 text-sm focus:border-primary focus:outline-none">
                      <option value="Débutant">Débutant</option>
                      <option value="Intermédiaire">Intermédiaire</option>
                      <option value="Avancé">Avancé</option>
                      <option value="Expert">Expert</option>
                    </select>
                    {competences.length > 1 && <button type="button" onClick={() => removeCompetence(index)} className="p-2 text-red-500 hover:bg-red-50"><X className="h-4 w-4" /></button>}
                  </div>
                ))}
              </div>
            </div>

            {/* Certifications */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <label className="block text-sm font-bold text-slate-900">Certifications / Diplômes</label>
                <button type="button" onClick={addCertification} className="flex items-center gap-1 text-xs font-semibold text-primary hover:text-primary/80"><Plus className="h-4 w-4" /> Ajouter</button>
              </div>
              <div className="space-y-2">
                {certifications.map((cert, index) => (
                  <div key={index} className="flex gap-2">
                    <input type="text" value={cert} onChange={(e) => updateCertification(index, e.target.value)} placeholder="Ex. CAP Plomberie" className="flex-1 border-2 border-slate-200 px-3 py-2 text-sm focus:border-primary focus:outline-none" />
                    {certifications.length > 1 && <button type="button" onClick={() => removeCertification(index)} className="p-2 text-red-500 hover:bg-red-50"><X className="h-4 w-4" /></button>}
                  </div>
                ))}
              </div>
            </div>

            {/* Points forts */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <label className="block text-sm font-bold text-slate-900">Points forts</label>
                <button type="button" onClick={addPointFort} className="flex items-center gap-1 text-xs font-semibold text-primary hover:text-primary/80"><Plus className="h-4 w-4" /> Ajouter</button>
              </div>
              <div className="space-y-2">
                {pointsForts.map((point, index) => (
                  <div key={index} className="flex gap-2">
                    <input type="text" value={point} onChange={(e) => updatePointFort(index, e.target.value)} placeholder="Ex. Devis gratuit sous 24h" className="flex-1 border-2 border-slate-200 px-3 py-2 text-sm focus:border-primary focus:outline-none" />
                    {pointsForts.length > 1 && <button type="button" onClick={() => removePointFort(index)} className="p-2 text-red-500 hover:bg-red-50"><X className="h-4 w-4" /></button>}
                  </div>
                ))}
              </div>
            </div>

            {/* Photos */}
            <div>
              <label className="block text-sm font-bold text-slate-900 mb-2">Photos de réalisations (Portfolio) *</label>
              <div className="border-2 border-dashed border-slate-300 rounded-lg p-6 text-center hover:border-primary transition-colors">
                <input type="file" multiple accept="image/*" onChange={handlePhotoChange} className="hidden" id="photo-upload" />
                <label htmlFor="photo-upload" className="cursor-pointer">
                  <Upload className="h-12 w-12 mx-auto text-slate-400 mb-2" />
                  <p className="text-sm font-semibold text-slate-700">Cliquez pour ajouter des photos</p>
                  <p className="text-xs text-slate-500 mt-1">Jusqu'à 10 photos (JPG, PNG, WEBP)</p>
                </label>
              </div>
              {previews.length > 0 && (
                <div className="grid grid-cols-4 gap-2 mt-4">
                  {previews.map((preview, index) => (
                    <div key={index} className="relative aspect-square">
                      <Image src={preview} alt={`Photo ${index + 1}`} fill className="object-cover rounded-lg" />
                      <button type="button" onClick={() => removePhoto(index)} className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full hover:bg-red-600"><X className="h-3 w-3" /></button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {error && <div className="bg-red-50 border-2 border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">{error}</div>}

            <button type="submit" disabled={loading || photos.length === 0} className="w-full bg-primary hover:bg-primary/90 text-white font-bold py-4 px-6 transition-all disabled:opacity-50 disabled:cursor-not-allowed">
              {loading ? "Publication en cours..." : "Publier le service"}
            </button>
          </form>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}