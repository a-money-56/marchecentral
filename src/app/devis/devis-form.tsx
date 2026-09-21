"use client";

import { useState, useRef } from "react";
import { MessageCircle, Send, Upload, X, Sparkles } from "lucide-react";

export function DevisForm() {
  const [nomProduit, setNomProduit] = useState("");
  const [description, setDescription] = useState("");
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageName, setImageName] = useState<string>("");
  const [useIA, setUseIA] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Limite à 5 Mo
      if (file.size > 5 * 1024 * 1024) {
        alert("L'image ne doit pas dépasser 5 Mo.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
        setImageName(file.name);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setImagePreview(null);
    setImageName("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!nomProduit.trim() && !description.trim() && !imagePreview) {
      alert("Veuillez décrire votre besoin ou ajouter une image de référence.");
      return;
    }

    setIsSubmitting(true);

    const numeroWhatsApp = "237690874086";

    let message = `Bonjour Marché Central,\n\n`;
    message += `Je souhaite demander un devis personnalisé :\n\n`;

    if (nomProduit.trim()) {
      message += `📦 *Produit / Besoin* : ${nomProduit.trim()}\n`;
    }
    if (description.trim()) {
      message += `📝 *Détails* : ${description.trim()}\n`;
    }
    if (imagePreview) {
      message += `🖼️ *Image de référence jointe* : ${imageName}\n`;
      message += `(Je vais vous envoyer l'image dans cette conversation)\n`;
    }

    message += `\nMerci de me recontacter avec vos propositions.\nCordialement.`;

    const messageEncode = encodeURIComponent(message);
    const lienWhatsApp = `https://wa.me/${numeroWhatsApp}?text=${messageEncode}`;

    window.open(lienWhatsApp, "_blank");

    // Reset après envoi
    setTimeout(() => {
      setIsSubmitting(false);
      setNomProduit("");
      setDescription("");
      removeImage();
    }, 1000);
  };

  return (
    <div className="rounded-2xl bg-white border border-slate-200 shadow-xl overflow-hidden">
      {/* En-tête du formulaire */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 px-6 py-5 border-b border-slate-200">
        <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
          <MessageCircle className="h-5 w-5 text-primary" />
          De quoi avez-vous besoin ?
        </h2>
        <p className="text-sm text-slate-600 mt-1">
          Joignez une image ou saisissez des mots-clés. Exemple : « 100 disjoncteurs modulaires Schneider, voir image jointe pour référence ».
        </p>
      </div>

      <form onSubmit={handleSubmit} className="p-6 space-y-5">
        {/* Zone d'upload d'image + texte combinée (style Alibaba) */}
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <div className="flex gap-4">
            {/* Zone d'upload d'image */}
            <div className="shrink-0">
              {imagePreview ? (
                <div className="relative h-24 w-24 rounded-lg overflow-hidden border border-slate-200 bg-white">
                  <img
                    src={imagePreview}
                    alt="Aperçu"
                    className="h-full w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={removeImage}
                    className="absolute top-1 right-1 h-6 w-6 rounded-full bg-red-500 text-white flex items-center justify-center hover:bg-red-600 transition-colors"
                    aria-label="Supprimer l'image"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="h-24 w-24 rounded-lg border-2 border-dashed border-slate-300 bg-white flex flex-col items-center justify-center gap-1 hover:border-primary hover:bg-primary/5 transition-colors"
                >
                  <Upload className="h-5 w-5 text-slate-400" />
                  <span className="text-[10px] text-slate-500 font-medium">Ajouter</span>
                </button>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
              />
            </div>

            {/* Zone de texte */}
            <div className="flex-1 min-w-0">
              <textarea
                value={nomProduit + (description ? "\n" + description : "")}
                onChange={(e) => {
                  const val = e.target.value;
                  const lines = val.split("\n");
                  setNomProduit(lines[0] || "");
                  setDescription(lines.slice(1).join("\n"));
                }}
                placeholder="Joignez une image ou saisissez des mots-clés. Par exemple : « 100 disjoncteurs modulaires, voir la pièce jointe pour référence de design »."
                rows={4}
                className="w-full h-full min-h-[96px] rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 resize-none"
              />
            </div>
          </div>

          {imageName && (
            <p className="mt-2 text-xs text-slate-500 flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Image ajoutée : {imageName}
            </p>
          )}
        </div>

        {/* Option IA */}
        <label className="flex items-start gap-3 p-3 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer">
          <input
            type="checkbox"
            checked={useIA}
            onChange={(e) => setUseIA(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-slate-300 text-primary focus:ring-primary"
          />
          <div className="flex-1">
            <div className="flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 text-indigo-500" />
              <span className="text-sm font-medium text-slate-900">
                Générer facilement des demandes de devis avec l'IA
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Laissez notre assistant vous aider à formuler votre demande de manière professionnelle.
            </p>
          </div>
        </label>

        {/* Bouton d'action principal (style Alibaba : orange vif, pleine largeur) */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full flex items-center justify-center gap-2 h-12 rounded-lg bg-amber-500 hover:bg-amber-600 text-white font-bold text-base shadow-lg shadow-amber-500/30 hover:shadow-xl hover:shadow-amber-500/40 transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Send className="h-4 w-4" />
          <span>{isSubmitting ? "Préparation..." : "Rédiger la demande"}</span>
        </button>

        <p className="text-xs text-slate-500 text-center">
           Après l'envoi, n'oubliez pas de joindre votre image directement dans la conversation WhatsApp.
        </p>
      </form>
    </div>
  );
}