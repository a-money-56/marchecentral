"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { 
  Phone, MessageCircle, MapPin, Clock, Star, CheckCircle2, 
  Award, Briefcase, Shield, ChevronRight, X, ZoomIn,
  Calendar, Users, ThumbsUp
} from "lucide-react";

type Competence = { label: string; niveau: "Débutant" | "Intermédiaire" | "Avancé" | "Expert" };
type Realisation = { photo: string; titre: string; description?: string };

type Prestataire = {
  id: string;
  nom: string;
  specialite: string;
  sous_titre: string;
  photo_profil: string;
  photo_couverture: string;
  photos_realisations: Realisation[];
  description: string;
  annees_experience: number;
  zone_intervention: string;
  disponibilite: "Disponible" | "Sur réservation" | "Indisponible";
  tarif_base: string;
  nombre_realisations: number;
  nombre_clients: number;
  competences: Competence[];
  certifications: string[];
  points_forts: string[];
  horaires: string;
  telephone: string;
};

type Props = {
  themeCouleur: "brun" | "bleu" | "vert" | "rouge" | "noir";
  prestataire: Prestataire;
};

const themes = {
  brun: { 
    primary: "bg-[#5c3a1f]",
    primaryHover: "hover:bg-[#3d2817]",
    text: "text-[#5c3a1f]",
    light: "bg-[#f5ede3]",
    border: "border-[#d4a574]",
    gradient: "from-[#3d2817] via-[#5c3a1f] to-[#3d2817]",
  },
  bleu: { 
    primary: "bg-[#1e3a5f]",
    primaryHover: "hover:bg-[#0f2744]",
    text: "text-[#1e3a5f]",
    light: "bg-[#e8f0f8]",
    border: "border-[#7ba3cc]",
    gradient: "from-[#0f2744] via-[#1e3a5f] to-[#0f2744]",
  },
  vert: { 
    primary: "bg-[#1a5c45]",
    primaryHover: "hover:bg-[#0f3d2e]",
    text: "text-[#1a5c45]",
    light: "bg-[#e6f2ed]",
    border: "border-[#7bc4a8]",
    gradient: "from-[#0f3d2e] via-[#1a5c45] to-[#0f3d2e]",
  },
  rouge: { 
    primary: "bg-[#7f1d1d]",
    primaryHover: "hover:bg-[#4a0f0f]",
    text: "text-[#7f1d1d]",
    light: "bg-[#f5e6e6]",
    border: "border-[#cc7b7b]",
    gradient: "from-[#4a0f0f] via-[#7f1d1d] to-[#4a0f0f]",
  },
  noir: { 
    primary: "bg-[#1a1a1a]",
    primaryHover: "hover:bg-[#000000]",
    text: "text-[#1a1a1a]",
    light: "bg-[#f0f0f0]",
    border: "border-[#9ca3af]",
    gradient: "from-[#1a1a1a] via-[#2d2d2d] to-[#1a1a1a]",
  },
};

const niveauCouleurs = {
  "Débutant": "bg-slate-200 text-slate-700",
  "Intermédiaire": "bg-blue-100 text-blue-700",
  "Avancé": "bg-emerald-100 text-emerald-700",
  "Expert": "bg-amber-100 text-amber-800",
};

const niveauLargeur = {
  "Débutant": "w-1/4",
  "Intermédiaire": "w-1/2",
  "Avancé": "w-3/4",
  "Expert": "w-full",
};

export function FichePrestataire({ themeCouleur, prestataire }: Props) {
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  const theme = themes[themeCouleur];

  const disponibiliteCouleur = {
    "Disponible": "bg-green-500",
    "Sur réservation": "bg-amber-500",
    "Indisponible": "bg-red-500",
  };

  return (
    <div className="bg-slate-50">
      {/* HERO SECTION */}
      <div className="relative">
        {/* Photo de couverture */}
        <div className="relative h-48 sm:h-64 lg:h-80 w-full overflow-hidden bg-slate-200">
          <Image
            src={prestataire.photo_couverture}
            alt="Couverture"
            fill
            className="object-cover"
            priority
          />
          <div className={`absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent`} />
          
          {/* Badge vérifié */}
          <div className="absolute top-4 right-4 flex items-center gap-2 bg-white/95 backdrop-blur-sm px-3 py-1.5 shadow-lg">
            <Shield className="h-4 w-4 text-green-600" />
            <span className="text-xs font-bold text-slate-900">Prestataire vérifié</span>
          </div>
        </div>

        {/* Informations principales en overlay */}
        <div className="relative -mt-20 sm:-mt-24 px-4 sm:px-8 lg:px-12 pb-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-end gap-4 sm:gap-6">
            {/* Photo de profil */}
            <div className="relative h-32 w-32 sm:h-40 sm:w-40 shrink-0 overflow-hidden border-4 border-white shadow-xl bg-white">
              <Image
                src={prestataire.photo_profil}
                alt={prestataire.nom}
                fill
                className="object-cover"
                priority
              />
            </div>

            {/* Infos */}
            <div className="flex-1 min-w-0 pt-2 sm:pt-0 sm:pb-2">
              <div className="flex items-center gap-2 mb-1">
                <div className={`h-2.5 w-2.5 rounded-full ${disponibiliteCouleur[prestataire.disponibilite]}`} />
                <span className="text-xs font-semibold text-slate-700">{prestataire.disponibilite}</span>
              </div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 truncate">
                {prestataire.nom}
              </h1>
              <p className={`text-sm sm:text-base font-semibold ${theme.text} mt-1`}>
                {prestataire.specialite}
              </p>
              <p className="text-xs sm:text-sm text-slate-600 mt-1 flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5" />
                {prestataire.zone_intervention}
              </p>
            </div>

            {/* Boutons d'action */}
            <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto sm:pb-2">
              <a
                href={`tel:${prestataire.telephone}`}
                className={`flex items-center justify-center gap-2 ${theme.primary} ${theme.primaryHover} text-white px-5 py-3 text-sm font-bold transition-all shadow-lg`}
              >
                <Phone className="h-4 w-4" />
                Appeler
              </a>
              <a
                href={`https://wa.me/237${prestataire.telephone}?text=Bonjour ${prestataire.nom}, je suis intéressé par vos services de ${prestataire.specialite}.`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white px-5 py-3 text-sm font-bold transition-all shadow-lg"
              >
                <MessageCircle className="h-4 w-4" />
                Devis WhatsApp
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* STATS RAPIDES */}
      <div className="px-4 sm:px-8 lg:px-12 py-6">
        <div className="grid grid-cols-3 gap-3 sm:gap-4">
          <div className="bg-white border-2 border-slate-200 p-4 text-center">
            <Briefcase className={`h-5 w-5 ${theme.text} mx-auto mb-1`} />
            <p className="text-xl sm:text-2xl font-black text-slate-900">{prestataire.annees_experience}</p>
            <p className="text-[10px] sm:text-xs text-slate-600 font-medium">ans d'expérience</p>
          </div>
          <div className="bg-white border-2 border-slate-200 p-4 text-center">
            <ThumbsUp className={`h-5 w-5 ${theme.text} mx-auto mb-1`} />
            <p className="text-xl sm:text-2xl font-black text-slate-900">{prestataire.nombre_realisations}</p>
            <p className="text-[10px] sm:text-xs text-slate-600 font-medium">réalisations</p>
          </div>
          <div className="bg-white border-2 border-slate-200 p-4 text-center">
            <Users className={`h-5 w-5 ${theme.text} mx-auto mb-1`} />
            <p className="text-xl sm:text-2xl font-black text-slate-900">{prestataire.nombre_clients}</p>
            <p className="text-[10px] sm:text-xs text-slate-600 font-medium">clients satisfaits</p>
          </div>
        </div>
      </div>

      {/* CONTENU PRINCIPAL */}
      <div className="px-4 sm:px-8 lg:px-12 pb-12 space-y-8">
        
        {/* À PROPOS */}
        <section className="bg-white border-2 border-slate-200 p-5 sm:p-6">
          <h2 className="text-lg sm:text-xl font-black text-slate-900 mb-3 flex items-center gap-2">
            <span className={`w-1 h-6 ${theme.primary}`} />
            À propos
          </h2>
          <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
            {prestataire.description}
          </p>
          <div className="mt-4 pt-4 border-t-2 border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex items-center gap-2 text-sm">
              <Clock className={`h-4 w-4 ${theme.text}`} />
              <span className="text-slate-700 font-medium">{prestataire.horaires}</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <MapPin className={`h-4 w-4 ${theme.text}`} />
              <span className="text-slate-700 font-medium">{prestataire.zone_intervention}</span>
            </div>
          </div>
        </section>

        {/* PORTFOLIO / RÉALISATIONS */}
        <section className="bg-white border-2 border-slate-200 p-5 sm:p-6">
          <h2 className="text-lg sm:text-xl font-black text-slate-900 mb-4 flex items-center gap-2">
            <span className={`w-1 h-6 ${theme.primary}`} />
            Portfolio — Réalisations récentes
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {prestataire.photos_realisations.map((realisation, idx) => (
              <button
                key={idx}
                onClick={() => setLightboxImage(realisation.photo)}
                className="group relative aspect-square overflow-hidden border-2 border-slate-200 cursor-pointer text-left"
              >
                <Image
                  src={realisation.photo}
                  alt={realisation.titre}
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="absolute bottom-0 left-0 right-0 p-2 translate-y-full group-hover:translate-y-0 transition-transform">
                  <p className="text-white text-xs font-bold truncate">{realisation.titre}</p>
                </div>
                <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <ZoomIn className="h-5 w-5 text-white drop-shadow-lg" />
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* COMPÉTENCES */}
        <section className="bg-white border-2 border-slate-200 p-5 sm:p-6">
          <h2 className="text-lg sm:text-xl font-black text-slate-900 mb-4 flex items-center gap-2">
            <span className={`w-1 h-6 ${theme.primary}`} />
            Compétences techniques
          </h2>
          <div className="space-y-4">
            {prestataire.competences.map((comp, idx) => (
              <div key={idx}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-sm font-semibold text-slate-800">{comp.label}</span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 ${niveauCouleurs[comp.niveau]}`}>
                    {comp.niveau}
                  </span>
                </div>
                <div className="h-2 bg-slate-100 overflow-hidden">
                  <div className={`h-full ${theme.primary} ${niveauLargeur[comp.niveau]} transition-all duration-700`} />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* CERTIFICATIONS & POINTS FORTS */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Certifications */}
          <section className="bg-white border-2 border-slate-200 p-5 sm:p-6">
            <h2 className="text-lg sm:text-xl font-black text-slate-900 mb-4 flex items-center gap-2">
              <span className={`w-1 h-6 ${theme.primary}`} />
              Certifications
            </h2>
            <ul className="space-y-2.5">
              {prestataire.certifications.map((cert, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <Award className={`h-5 w-5 ${theme.text} shrink-0 mt-0.5`} />
                  <span className="text-sm text-slate-700 font-medium">{cert}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Points forts */}
          <section className="bg-white border-2 border-slate-200 p-5 sm:p-6">
            <h2 className="text-lg sm:text-xl font-black text-slate-900 mb-4 flex items-center gap-2">
              <span className={`w-1 h-6 ${theme.primary}`} />
              Pourquoi le choisir
            </h2>
            <ul className="space-y-2.5">
              {prestataire.points_forts.map((point, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <CheckCircle2 className="h-5 w-5 text-green-600 shrink-0 mt-0.5" />
                  <span className="text-sm text-slate-700 font-medium">{point}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* TARIF */}
        <section className={`${theme.light} border-2 ${theme.border} p-5 sm:p-6`}>
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">Tarif indicatif</p>
              <p className="text-2xl sm:text-3xl font-black text-slate-900">{prestataire.tarif_base}</p>
              <p className="text-xs text-slate-600 mt-1">Devis personnalisé gratuit selon votre projet</p>
            </div>
            <a
              href={`https://wa.me/237${prestataire.telephone}?text=Bonjour ${prestataire.nom}, je souhaite obtenir un devis pour ${prestataire.specialite}.`}
              target="_blank"
              rel="noopener noreferrer"
              className={`${theme.primary} ${theme.primaryHover} text-white px-6 py-3 font-bold text-sm shadow-lg transition-all flex items-center gap-2`}
            >
              Demander un devis
              <ChevronRight className="h-4 w-4" />
            </a>
          </div>
        </section>

        {/* CTA FINAL */}
        <section className="bg-white border-2 border-slate-200 p-5 sm:p-6 text-center">
          <h3 className="text-lg sm:text-xl font-black text-slate-900 mb-2">
            Besoin d'un professionnel de confiance ?
          </h3>
          <p className="text-sm text-slate-600 mb-4">
            Contactez {prestataire.nom} directement pour discuter de votre projet
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <a
              href={`tel:${prestataire.telephone}`}
              className={`flex items-center justify-center gap-2 ${theme.primary} ${theme.primaryHover} text-white px-6 py-3 font-bold text-sm shadow-lg transition-all`}
            >
              <Phone className="h-4 w-4" />
              Appeler maintenant
            </a>
            <a
              href={`https://wa.me/237${prestataire.telephone}?text=Bonjour ${prestataire.nom}, je suis intéressé par vos services.`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white px-6 py-3 font-bold text-sm shadow-lg transition-all"
            >
              <MessageCircle className="h-4 w-4" />
              Écrire sur WhatsApp
            </a>
          </div>
        </section>
      </div>

      {/* LIGHTBOX */}
      {lightboxImage && (
        <div 
          className="fixed inset-0 z-[10001] bg-black/95 flex items-center justify-center p-2 sm:p-4" 
          onClick={() => setLightboxImage(null)}
        >
          <button 
            className="absolute top-4 right-4 text-white p-2 z-10 bg-black/50 hover:bg-black/80 transition-colors" 
            onClick={() => setLightboxImage(null)}
          >
            <X className="h-8 w-8" />
          </button>
          <div className="relative w-full h-full max-w-7xl max-h-[90vh]" onClick={(e) => e.stopPropagation()}>
            <Image 
              src={lightboxImage} 
              alt="Zoom réalisation" 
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