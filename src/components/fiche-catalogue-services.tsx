"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Phone, MessageCircle, X, CheckCircle2, MapPin, Clock, Star, ChevronLeft, ChevronRight, ZoomIn } from "lucide-react";

type Competence = { label: string; niveau: string };
type Realisation = { photo: string; description: string };
type Prestataire = {
  id: string;
  nom: string;
  specialite: string;
  photo_profil: string;
  photos_realisations: string[];
  description: string;
  annees_experience: number;
  zone_intervention: string;
  disponibilite: string;
  tarif: string;
  competences: Competence[];
  certifications: string[];
  points_forts: string[];
};

type CategorieService = {
  nom: string;
  icon: string;
  prestataires: Prestataire[];
};

type Props = {
  themeCouleur: "brun" | "bleu" | "vert" | "rouge" | "noir";
  categories: CategorieService[];
  nomBoutique: string;
  telephone: string;
};

const themes = {
  brun: { 
    bandeau: "bg-gradient-to-r from-[#3d2817] via-[#5c3a1f] to-[#3d2817]",
    text: "text-[#5c3a1f]",
    button: "bg-[#5c3a1f] hover:bg-[#3d2817]",
    light: "bg-[#f5ede3]",
    border: "border-[#d4a574]",
  },
  bleu: { 
    bandeau: "bg-gradient-to-r from-[#0f2744] via-[#1e3a5f] to-[#0f2744]",
    text: "text-[#1e3a5f]",
    button: "bg-[#1e3a5f] hover:bg-[#0f2744]",
    light: "bg-[#e8f0f8]",
    border: "border-[#7ba3cc]",
  },
  vert: { 
    bandeau: "bg-gradient-to-r from-[#0f3d2e] via-[#1a5c45] to-[#0f3d2e]",
    text: "text-[#1a5c45]",
    button: "bg-[#1a5c45] hover:bg-[#0f3d2e]",
    light: "bg-[#e6f2ed]",
    border: "border-[#7bc4a8]",
  },
  rouge: { 
    bandeau: "bg-gradient-to-r from-[#4a0f0f] via-[#7f1d1d] to-[#4a0f0f]",
    text: "text-[#7f1d1d]",
    button: "bg-[#7f1d1d] hover:bg-[#4a0f0f]",
    light: "bg-[#f5e6e6]",
    border: "border-[#cc7b7b]",
  },
  noir: { 
    bandeau: "bg-gradient-to-r from-[#1a1a1a] via-[#2d2d2d] to-[#1a1a1a]",
    text: "text-[#1a1a1a]",
    button: "bg-[#1a1a1a] hover:bg-[#000000]",
    light: "bg-[#f0f0f0]",
    border: "border-[#9ca3af]",
  },
};

export function FicheCatalogueServices({ themeCouleur, categories, nomBoutique, telephone }: Props) {
  const [prestataireSelectionne, setPrestataireSelectionne] = useState<Prestataire | null>(null);
  const [photoActiveIndex, setPhotoActiveIndex] = useState(0);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  const theme = themes[themeCouleur];

  const ouvrirModal = (prestataire: Prestataire) => {
    setPrestataireSelectionne(prestataire);
    setPhotoActiveIndex(0);
  };

  const photoPrecedente = () => {
    if (prestataireSelectionne) {
      setPhotoActiveIndex((prev) => prev === 0 ? prestataireSelectionne.photos_realisations.length - 1 : prev - 1);
    }
  };

  const photoSuivante = () => {
    if (prestataireSelectionne) {
      setPhotoActiveIndex((prev) => prev === prestataireSelectionne.photos_realisations.length - 1 ? 0 : prev + 1);
    }
  };

  return (
    <div className="space-y-12">
      {/* HEADER BOUTIQUE */}
      <div className={`${theme.bandeau} overflow-hidden shadow-2xl`}>
        <div className="px-6 py-10 sm:px-12 sm:py-14">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="space-y-3">
              <p className="text-xs font-semibold tracking-[0.3em] text-white/60 uppercase">Catalogue Officiel</p>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight">{nomBoutique}</h1>
              <p className="text-base text-white/70 font-light max-w-xl">Prestataires de services vérifiés — Qualité professionnelle garantie</p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <a href={`tel:${telephone}`} className="flex items-center gap-2 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white border border-white/20 hover:bg-white/20 transition-all">
                <Phone className="h-4 w-4" /> <span>Appeler</span>
              </a>
              <a href={`https://wa.me/237${telephone}?text=Bonjour ${nomBoutique}, je cherche un prestataire de services.`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 bg-green-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-green-700 transition-all">
                <MessageCircle className="h-4 w-4" /> <span>WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* SECTIONS PAR CATÉGORIE */}
      {categories.map((categorie, catIndex) => (
        <div key={catIndex} className="space-y-6">
          <div className={`${theme.bandeau} overflow-hidden`}>
            <div className="px-6 py-4 flex items-center justify-between">
              <h2 className="text-xl sm:text-2xl font-black text-white tracking-wide uppercase">{categorie.nom}</h2>
              <div className="text-3xl">{categorie.icon}</div>
            </div>
          </div>

          {/* GRILLE DE PRESTATAIRES */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {categorie.prestataires.map((prestataire, index) => (
              <div
                key={prestataire.id}
                onClick={() => ouvrirModal(prestataire)}
                className="group cursor-pointer bg-white border-2 border-slate-200 overflow-hidden hover:border-slate-400 hover:shadow-xl transition-all duration-300 flex flex-col"
              >
                {/* Photo principale */}
                <div className="relative w-full bg-slate-100" style={{ aspectRatio: '4/3' }}>
                  <Image
                    src={prestataire.photo_profil}
                    alt={prestataire.nom}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  {/* Badge disponibilité */}
                  <div className={`absolute top-0 left-0 px-3 py-1 text-xs font-bold text-white ${
                    prestataire.disponibilite === "Disponible" ? "bg-green-600" : "bg-amber-600"
                  }`}>
                    {prestataire.disponibilite}
                  </div>
                  {/* Badge années d'expérience */}
                  <div className="absolute top-0 right-0 bg-black/70 text-white text-xs px-2 py-1 font-semibold flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {prestataire.annees_experience} ans
                  </div>
                  {/* Miniature réalisation en bas à droite */}
                  {prestataire.photos_realisations.length > 0 && (
                    <div className="absolute bottom-2 right-2 w-20 h-16 overflow-hidden border-2 border-white shadow-lg bg-white">
                      <Image
                        src={prestataire.photos_realisations[0]}
                        alt="Réalisation"
                        fill
                        className="object-cover"
                      />
                      <div className="absolute bottom-0 left-0 right-0 bg-black/60 text-white text-[8px] text-center py-0.5 font-semibold">
                        PORTFOLIO
                      </div>
                    </div>
                  )}
                </div>

                {/* Bandeau titre */}
                <div className={`${theme.bandeau} px-4 py-3 flex items-center gap-3 shrink-0`}>
                  <span className="text-2xl font-black text-white/30">{String(index + 1).padStart(2, "0")}</span>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-black text-white truncate">{prestataire.nom}</h3>
                    <p className="text-xs text-white/70 truncate">{prestataire.specialite}</p>
                  </div>
                </div>

                {/* Infos prestataire */}
                <div className="p-4 flex-1 flex flex-col">
                  {/* Zone d'intervention */}
                  <div className="flex items-center gap-2 text-xs mb-3">
                    <MapPin className="h-3 w-3 text-slate-500" />
                    <span className="text-slate-700 font-medium">{prestataire.zone_intervention}</span>
                  </div>

                  {/* Compétences clés (3 premières) */}
                  <div className="space-y-1.5 mb-4 flex-1">
                    {prestataire.competences.slice(0, 3).map((comp, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-xs">
                        <CheckCircle2 className="h-3 w-3 text-green-600" />
                        <span className="text-slate-900 font-medium">{comp.label}</span>
                      </div>
                    ))}
                  </div>

                  {/* Tarif et bouton */}
                  <div className={`pt-3 border-t-2 ${theme.border} flex items-center justify-between`}>
                    <div>
                      <p className="text-[10px] font-semibold text-slate-500 uppercase">Tarif indicatif</p>
                      <p className={`text-sm font-black ${theme.text}`}>{prestataire.tarif}</p>
                    </div>
                    <button className={`${theme.button} text-white px-4 py-2 text-xs font-bold transition-all`}>
                      Demander devis
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}

      {/* MODAL DÉTAIL PRESTATAIRE */}
      {prestataireSelectionne && (
        <div 
          className="fixed inset-0 z-[10000] flex items-end sm:items-center justify-center bg-black/90 backdrop-blur-sm" 
          onClick={() => setPrestataireSelectionne(null)}
        >
          <div 
            className="bg-white w-full sm:max-w-6xl h-[95vh] sm:h-auto sm:max-h-[90vh] sm:my-8 shadow-2xl flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header Modal */}
            <div className={`${theme.bandeau} px-4 py-3 sm:px-6 sm:py-4 flex items-center justify-between shrink-0`}>
              <h2 className="text-xl sm:text-2xl font-black text-white truncate pr-4">{prestataireSelectionne.nom}</h2>
              <button onClick={() => setPrestataireSelectionne(null)} className="p-2 text-white hover:bg-white/20 transition-colors shrink-0">
                <X className="h-6 w-6" />
              </button>
            </div>

            {/* Contenu Scrollable */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-8">
              {/* Galerie Photos Réalisations */}
              <div className="mb-6">
                <div 
                  className="relative w-full bg-slate-100 mb-4 cursor-zoom-in group" 
                  style={{ aspectRatio: '16/9' }}
                  onClick={() => setLightboxImage(prestataireSelectionne.photos_realisations[photoActiveIndex])}
                >
                  <Image 
                    src={prestataireSelectionne.photos_realisations[photoActiveIndex]} 
                    alt={`Réalisation ${photoActiveIndex + 1}`} 
                    fill 
                    className="object-cover transition-opacity duration-300" 
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                    <ZoomIn className="h-12 w-12 text-white opacity-0 group-hover:opacity-100 transition-opacity drop-shadow-lg" />
                  </div>
                  
                  {prestataireSelectionne.photos_realisations.length > 1 && (
                    <>
                      <button onClick={(e) => { e.stopPropagation(); photoPrecedente(); }} className="absolute left-4 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white p-2 transition-all">
                        <ChevronLeft className="h-6 w-6" />
                      </button>
                      <button onClick={(e) => { e.stopPropagation(); photoSuivante(); }} className="absolute right-4 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white p-2 transition-all">
                        <ChevronRight className="h-6 w-6" />
                      </button>
                    </>
                  )}
                  <div className="absolute bottom-4 right-4 bg-black/70 text-white text-sm px-3 py-1.5 font-semibold">
                    {photoActiveIndex + 1} / {prestataireSelectionne.photos_realisations.length}
                  </div>
                </div>

                {prestataireSelectionne.photos_realisations.length > 1 && (
                  <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                    {prestataireSelectionne.photos_realisations.map((photo, idx) => (
                      <button
                        key={idx}
                        onClick={(e) => { e.stopPropagation(); setPhotoActiveIndex(idx); }}
                        className={`relative overflow-hidden border-2 transition-all cursor-zoom-in`}
                        style={{ aspectRatio: '4/3' }}
                      >
                        <Image src={photo} alt={`Réalisation ${idx + 1}`} fill className="object-cover" />
                        <div className={`absolute inset-0 ${idx === photoActiveIndex ? "bg-primary/20 ring-2 ring-inset ring-primary" : "bg-transparent"}`} />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Description */}
              <div className="mb-6">
                <h3 className="text-lg font-black text-slate-900 mb-3 uppercase tracking-wider border-b-2 border-slate-200 pb-2">À propos</h3>
                <p className="text-sm text-slate-700 leading-relaxed">{prestataireSelectionne.description}</p>
              </div>

              {/* Infos clés */}
              <div className="grid md:grid-cols-2 gap-6 mb-6">
                <div>
                  <h3 className="text-lg font-black text-slate-900 mb-3 uppercase tracking-wider border-b-2 border-slate-200 pb-2">Informations</h3>
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-slate-600" />
                      <span className="text-sm font-medium text-slate-700">{prestataireSelectionne.annees_experience} ans d'expérience</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-slate-600" />
                      <span className="text-sm font-medium text-slate-700">{prestataireSelectionne.zone_intervention}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Star className="h-4 w-4 text-slate-600" />
                      <span className="text-sm font-medium text-slate-700">{prestataireSelectionne.disponibilite}</span>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-black text-slate-900 mb-3 uppercase tracking-wider border-b-2 border-slate-200 pb-2">Tarif</h3>
                  <div className={`p-4 ${theme.light} border-2 ${theme.border}`}>
                    <p className="text-2xl font-black text-slate-900">{prestataireSelectionne.tarif}</p>
                    <p className="text-xs text-slate-600 mt-1">Tarif indicatif, devis personnalisé selon le projet</p>
                  </div>
                </div>
              </div>

              {/* Compétences */}
              <div className="mb-6">
                <h3 className="text-lg font-black text-slate-900 mb-3 uppercase tracking-wider border-b-2 border-slate-200 pb-2">Compétences</h3>
                <div className="grid grid-cols-2 gap-2">
                  {prestataireSelectionne.competences.map((comp, idx) => (
                    <div key={idx} className="flex items-center gap-2 p-2 bg-slate-50 border border-slate-200">
                      <CheckCircle2 className="h-4 w-4 text-green-600 shrink-0" />
                      <span className="text-sm text-slate-700">{comp.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Certifications */}
              {prestataireSelectionne.certifications.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-lg font-black text-slate-900 mb-3 uppercase tracking-wider border-b-2 border-slate-200 pb-2">Certifications</h3>
                  <ul className="space-y-2">
                    {prestataireSelectionne.certifications.map((cert, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle2 className="h-5 w-5 text-green-600 shrink-0 mt-0.5" />
                        <span className="text-sm text-slate-700">{cert}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Points forts */}
              {prestataireSelectionne.points_forts.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-lg font-black text-slate-900 mb-3 uppercase tracking-wider border-b-2 border-slate-200 pb-2">Pourquoi choisir ce prestataire</h3>
                  <ul className="space-y-2">
                    {prestataireSelectionne.points_forts.map((point, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <Star className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
                        <span className="text-sm text-slate-700">{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* CTA */}
              <div className={`pt-6 border-t-2 ${theme.border} flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4`}>
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Besoin d'un devis ?</p>
                  <p className="text-sm text-slate-700">Contactez-nous pour une estimation gratuite</p>
                </div>
                <a
                  href={`https://wa.me/237${telephone}?text=Bonjour ${nomBoutique}, je suis intéressé par les services de ${prestataireSelectionne.nom} (${prestataireSelectionne.specialite}).`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${theme.button} text-white px-8 py-4 font-bold text-base shadow-lg transition-all flex items-center gap-3 w-full sm:w-auto justify-center`}
                >
                  <MessageCircle className="h-5 w-5" />
                  Demander un devis
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* LIGHTBOX */}
      {lightboxImage && (
        <div 
          className="fixed inset-0 z-[10001] bg-black/95 flex items-center justify-center p-2 sm:p-4" 
          onClick={() => setLightboxImage(null)}
        >
          <button className="absolute top-4 right-4 text-white p-2 z-10 bg-black/50 rounded-full hover:bg-black/80 transition-colors" onClick={() => setLightboxImage(null)}>
            <X className="h-8 w-8" />
          </button>
          <div className="relative w-full h-full max-w-7xl max-h-[90vh]" onClick={(e) => e.stopPropagation()}>
            <Image 
              src={lightboxImage} 
              alt="Zoom" 
              fill 
              className="object-contain" 
              priority
            />
          </div>
        </div>
      )}
    </div>
  );
}