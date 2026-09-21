"use client";

import { Truck, ExternalLink } from "lucide-react";

const LIVREURS = [
  { 
    nom: "Yango Delivery", 
    description: "Livraison express urbaine",
    url: "https://yango.com/", 
    logo: "/yango.jpg",
    couleur: "bg-yellow-400",
    externe: true
  },
  { 
    nom: "Gozem", 
    description: "Coursiers et livraison",
    url: "https://gozem.com/", 
    logo: "/gozem.png",
    couleur: "bg-green-500",
    externe: true
  },
  { 
    nom: "Joe Cargo", 
    description: "Fret et logistique",
    url: "https://joecargo.com/", 
    logo: "/joe_cargo.jpg",
    couleur: "bg-blue-600",
    externe: true
  },
  { 
    nom: "Rechercher un livreur", 
    description: "Trouver sur la plateforme",
    url: "/recherche?q=livraison", 
    logo: "/rechercher_un_livreur.jpg",
    couleur: "bg-slate-700",
    externe: false
  },
];

export function RecherchesConnexes() {
  return (
    <section className="w-full bg-white py-8 sm:py-10 border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="mb-6">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Truck className="h-6 w-6 text-primary" />
            Services de livraison
          </h2>
          <p className="text-sm text-slate-500 mt-1">Nos partenaires logistiques au Cameroun</p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4">
          {LIVREURS.map((livreur, index) => (
            <a
              key={index}
              href={livreur.url}
              target={livreur.externe ? "_blank" : "_self"}
              rel={livreur.externe ? "noopener noreferrer" : undefined}
              className="group flex flex-col items-center p-4 rounded-md border border-slate-200 bg-white shadow-sm hover:shadow-md hover:border-primary/30 hover:-translate-y-0.5 transition-all duration-200"
            >
              <div className="relative h-16 w-16 sm:h-20 sm:w-20 mb-3">
                {livreur.logo ? (
                  <img
                    src={livreur.logo}
                    alt={livreur.nom}
                    className="h-full w-full object-contain rounded-md"
                  />
                ) : (
                  <div className={`h-full w-full rounded-md ${livreur.couleur} flex items-center justify-center`}>
                    <Truck className="h-8 w-8 text-white" />
                  </div>
                )}
              </div>
              
              <h3 className="font-bold text-slate-900 text-xs sm:text-sm text-center line-clamp-1 group-hover:text-primary transition-colors">
                {livreur.nom}
              </h3>
              <p className="text-[10px] sm:text-xs text-slate-500 text-center mt-0.5 line-clamp-1">
                {livreur.description}
              </p>

              {livreur.externe && (
                <ExternalLink className="h-3 w-3 text-slate-400 mt-1 opacity-0 group-hover:opacity-100 transition-opacity" />
              )}
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}