"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ShoppingCart, Phone, MessageCircle, X, CheckCircle2, ChevronLeft, ChevronRight, ZoomIn } from "lucide-react";

type Caracteristique = { label: string; valeur: string };
type Produit = {
  id: string;
  nom: string;
  sous_titre?: string;
  photo_principale: string;
  photos: string[];
  prix: number;
  caracteristiques: Caracteristique[];
  garantie?: string;
  disponibilite?: string;
  points_forts?: string[];
};

type CategorieProduit = {
  nom: string;
  logo_marque?: string;
  produits: Produit[];
};

type Props = {
  themeCouleur: "brun" | "bleu" | "vert" | "rouge" | "noir";
  categories: CategorieProduit[];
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

export function FicheCataloguePro({ themeCouleur, categories, nomBoutique, telephone }: Props) {
  const [produitSelectionne, setProduitSelectionne] = useState<Produit | null>(null);
  const [photoActiveIndex, setPhotoActiveIndex] = useState(0);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null); // État pour le zoom
  const theme = themes[themeCouleur];

  const ouvrirModal = (produit: Produit) => {
    setProduitSelectionne(produit);
    setPhotoActiveIndex(0);
  };

  const photoPrecedente = () => {
    if (produitSelectionne) {
      setPhotoActiveIndex((prev) => prev === 0 ? produitSelectionne.photos.length - 1 : prev - 1);
    }
  };

  const photoSuivante = () => {
    if (produitSelectionne) {
      setPhotoActiveIndex((prev) => prev === produitSelectionne.photos.length - 1 ? 0 : prev + 1);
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
              <p className="text-base text-white/70 font-light max-w-xl">Concessionnaire agréé — Véhicules neufs avec garantie constructeur</p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <a href={`tel:${telephone}`} className="flex items-center gap-2 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white border border-white/20 hover:bg-white/20 transition-all">
                <Phone className="h-4 w-4" /> <span>Appeler</span>
              </a>
              <a href={`https://wa.me/237${telephone}?text=Bonjour ${nomBoutique}, je suis intéressé par vos véhicules.`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 bg-green-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-green-700 transition-all">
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
              {categorie.logo_marque && <div className="text-white/90 font-black text-2xl sm:text-3xl tracking-wider">{categorie.logo_marque}</div>}
            </div>
          </div>

          {/* GRILLE DE PRODUITS - LAYOUT FLEX VERTICAL STRICT */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {categorie.produits.map((produit, index) => (
              <div
                key={produit.id}
                onClick={() => ouvrirModal(produit)}
                className="group cursor-pointer bg-white border-2 border-slate-200 overflow-hidden hover:border-slate-400 hover:shadow-xl transition-all duration-300 flex flex-col"
              >
                {/* 1. IMAGE (Toujours en haut, jamais couverte) */}
                <div className="relative w-full bg-slate-100" style={{ aspectRatio: '4/3' }}>
                  <Image
                    src={produit.photo_principale}
                    alt={produit.nom}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  {produit.disponibilite && (
                    <div className={`absolute top-0 left-0 px-3 py-1 text-xs font-bold text-white ${produit.disponibilite === "En stock" ? "bg-green-600" : "bg-amber-600"}`}>
                      {produit.disponibilite}
                    </div>
                  )}
                  {produit.photos.length > 1 && (
                    <div className="absolute bottom-2 right-2 w-20 h-16 overflow-hidden border-2 border-white shadow-lg bg-white">
                      <Image src={produit.photos[1]} alt="Intérieur" fill className="object-cover" />
                      <div className="absolute bottom-0 left-0 right-0 bg-black/60 text-white text-[8px] text-center py-0.5 font-semibold">INTÉRIEUR</div>
                    </div>
                  )}
                  <div className="absolute top-0 right-0 bg-black/70 text-white text-xs px-2 py-1 font-semibold flex items-center gap-1">
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                    {produit.photos.length + 1}
                  </div>
                </div>

                {/* 2. BANDEAU TITRE (Toujours en dessous de l'image) */}
                <div className={`${theme.bandeau} px-4 py-3 flex items-center gap-3 shrink-0`}>
                  <span className="text-2xl font-black text-white/30">{String(index + 1).padStart(2, "0")}</span>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-black text-white truncate">{produit.nom}</h3>
                    {produit.sous_titre && <p className="text-xs text-white/70 truncate">{produit.sous_titre}</p>}
                  </div>
                </div>

                {/* 3. INFOS PRODUIT */}
                <div className="p-4 flex-1 flex flex-col">
                  <div className="space-y-1.5 mb-4 flex-1">
                    {produit.caracteristiques.slice(0, 3).map((carac, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-xs">
                        <span className="font-semibold text-slate-600">{carac.label}:</span>
                        <span className="text-slate-900 font-medium">{carac.valeur}</span>
                      </div>
                    ))}
                  </div>
                  <div className={`pt-3 border-t-2 ${theme.border} flex items-center justify-between`}>
                    <div>
                      <p className="text-[10px] font-semibold text-slate-500 uppercase">Prix TTC</p>
                      <p className={`text-xl font-black ${theme.text}`}>{produit.prix.toLocaleString("fr-FR")} FCFA</p>
                    </div>
<a href={`https://wa.me/237${telephone}?text=Bonjour ${nomBoutique}, je suis intéressé par le véhicule ${produit.nom} au prix de ${produit.prix.toLocaleString("fr-FR")} FCFA.`} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()} className={`${theme.button} text-white px-4 py-2 text-xs font-bold transition-all flex items-center gap-1`}><MessageCircle className="h-3 w-3" />Commander</a>

                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}

      {/* MODAL DÉTAIL PRODUIT (Optimisé Mobile + Lightbox) */}
      {produitSelectionne && (
        <div 
          className="fixed inset-0 z-[10000] flex items-end sm:items-center justify-center bg-black/90 backdrop-blur-sm" 
          onClick={() => setProduitSelectionne(null)}
        >
          <div 
            className="bg-white w-full sm:max-w-6xl h-[95vh] sm:h-auto sm:max-h-[90vh] sm:my-8 shadow-2xl flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header Modal */}
            <div className={`${theme.bandeau} px-4 py-3 sm:px-6 sm:py-4 flex items-center justify-between shrink-0`}>
              <h2 className="text-xl sm:text-2xl font-black text-white truncate pr-4">{produitSelectionne.nom}</h2>
              <button onClick={() => setProduitSelectionne(null)} className="p-2 text-white hover:bg-white/20 transition-colors shrink-0">
                <X className="h-6 w-6" />
              </button>
            </div>

            {/* Contenu Scrollable */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-8">
              {/* Galerie Photo avec Lightbox */}
              <div className="mb-6">
                <div 
                  className="relative w-full bg-slate-100 mb-4 cursor-zoom-in group" 
                  style={{ aspectRatio: '16/9' }}
                  onClick={() => setLightboxImage(produitSelectionne.photos[photoActiveIndex])}
                >
                  <Image 
                    src={produitSelectionne.photos[photoActiveIndex]} 
                    alt={`${produitSelectionne.nom} - Vue ${photoActiveIndex + 1}`} 
                    fill 
                    className="object-cover transition-opacity duration-300" 
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                    <ZoomIn className="h-12 w-12 text-white opacity-0 group-hover:opacity-100 transition-opacity drop-shadow-lg" />
                  </div>
                  
                  {produitSelectionne.photos.length > 1 && (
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
                    {photoActiveIndex + 1} / {produitSelectionne.photos.length}
                  </div>
                </div>

                {produitSelectionne.photos.length > 1 && (
                  <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                    {produitSelectionne.photos.map((photo, idx) => (
                      <button
                        key={idx}
                        onClick={(e) => { e.stopPropagation(); setPhotoActiveIndex(idx); }}
                        className={`relative overflow-hidden border-2 transition-all cursor-zoom-in`}
                        style={{ aspectRatio: '4/3' }}
                      >
                        <Image src={photo} alt={`Vue ${idx + 1}`} fill className="object-cover" />
                        <div className={`absolute inset-0 ${idx === photoActiveIndex ? "bg-primary/20 ring-2 ring-inset ring-primary" : "bg-transparent"}`} />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Caractéristiques et Infos */}
              <div className="grid md:grid-cols-2 gap-8 mb-6">
                <div>
                  <h3 className="text-lg font-black text-slate-900 mb-4 uppercase tracking-wider border-b-2 border-slate-200 pb-2">Caractéristiques techniques</h3>
                  <div className="space-y-2">
                    {produitSelectionne.caracteristiques.map((carac, idx) => (
                      <div key={idx} className="flex items-center justify-between py-2 border-b border-slate-100">
                        <span className="text-sm text-slate-600 font-medium">{carac.label}</span>
                        <span className="text-sm font-bold text-slate-900 text-right">{carac.valeur}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="space-y-6">
                  {produitSelectionne.points_forts && (
                    <div>
                      <h3 className="text-lg font-black text-slate-900 mb-4 uppercase tracking-wider border-b-2 border-slate-200 pb-2">Points forts</h3>
                      <ul className="space-y-2">
                        {produitSelectionne.points_forts.map((point, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <CheckCircle2 className="h-5 w-5 text-green-600 shrink-0 mt-0.5" />
                            <span className="text-sm text-slate-700">{point}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {(produitSelectionne.garantie || produitSelectionne.disponibilite) && (
                    <div className={`p-4 ${theme.light} border-2 ${theme.border}`}>
                      {produitSelectionne.garantie && (
                        <div className="flex items-center gap-2 mb-2">
                          <CheckCircle2 className="h-4 w-4 text-slate-700" />
                          <span className="text-sm font-bold text-slate-900">Garantie : {produitSelectionne.garantie}</span>
                        </div>
                      )}
                      {produitSelectionne.disponibilite && (
                        <div className="flex items-center gap-2">
                          <div className={`h-3 w-3 ${produitSelectionne.disponibilite === "En stock" ? "bg-green-500" : "bg-amber-500"}`} />
                          <span className="text-sm font-bold text-slate-900">{produitSelectionne.disponibilite}</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              <div className={`pt-6 border-t-2 ${theme.border} flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4`}>
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Prix TTC</p>
                  <p className={`text-3xl sm:text-4xl font-black ${theme.text}`}>{produitSelectionne.prix.toLocaleString("fr-FR")} FCFA</p>
                </div>
                <Link href={`/negocier/${produitSelectionne.id}`} className={`${theme.button} text-white px-8 py-4 font-bold text-base shadow-lg transition-all flex items-center gap-3 w-full sm:w-auto justify-center`}>
                  <ShoppingCart className="h-5 w-5" /> Commander ce véhicule
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* LIGHTBOX (ZOOM PLEIN ÉCRAN) */}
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