"use client";

import Link from "next/link";
import { ArrowRight, Briefcase, ShieldCheck } from "lucide-react";
import { useLanguage } from "@/context/language-context";

export function ExplorerServices() {
  const { t } = useLanguage();

  // Les titres sont maintenant traduits dynamiquement via le dictionnaire
  const services = [
    { titre: t.home.services.electrician, slug: "Électricien", image: "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&q=80&w=400" },
    { titre: t.home.services.plumber, slug: "Plombier", image: "https://images.unsplash.com/photo-1585704032915-c3400ca199e7?auto=format&fit=crop&q=80&w=400" },
    { titre: t.home.services.mason, slug: "Maçon", image: "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&q=80&w=400" },
    { titre: t.home.services.painter, slug: "Peintre", image: "https://images.unsplash.com/photo-1589939705387-3518cc942a07?auto=format&fit=crop&q=80&w=400" },
    { titre: t.home.services.tiler, slug: "Carreleur", image: "https://images.unsplash.com/photo-1581141849291-1125c7b692b5?auto=format&fit=crop&q=80&w=400" },
    { titre: t.home.services.carRental, slug: "Location voiture", image: "https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?auto=format&fit=crop&q=80&w=400" },
    { titre: t.home.services.eventHalls, slug: "Salle événementielle", image: "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&q=80&w=400" },
    { titre: t.home.services.repairman, slug: "Réparateur", image: "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&q=80&w=400" },
  ];

  return (
    <section className="w-full bg-white border-y border-slate-200 py-10 sm:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-6 gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">{t.home.exploreServices}</h2>
            <p className="text-sm text-slate-500 mt-1">{t.home.exploreServicesSub}</p>
          </div>
          <Link
            href="/recherche?categorie=Services"
            className="flex items-center gap-2 text-sm font-semibold text-primary hover:text-primary/80 transition-colors"
          >
            {t.home.seeAllServices} <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mb-8 rounded-xl border-l-4 border-primary bg-primary/5 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-start gap-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10">
            <Briefcase className="h-5 w-5 text-primary" />
          </div>
          <div className="flex-1">
            <h3 className="text-base font-bold text-slate-900 mb-1">
              {t.home.needProfessional}
            </h3>
            <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
              {t.home.professionalDesc}
            </p>
          </div>
          <Link
            href="/recherche?q=devis+travaux"
            className="shrink-0 inline-flex items-center justify-center rounded-lg bg-primary px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-primary/90 transition-all active:scale-95"
          >
            {t.home.requestQuote}
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {services.map((service) => (
            <Link
              key={service.slug}
              href={`/recherche?q=${encodeURIComponent(service.slug)}`}
              className="group relative flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm hover:shadow-lg hover:border-primary/30 transition-all duration-300"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100">
                <img
                  src={service.image}
                  alt={service.titre}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
              </div>
              <div className="absolute bottom-0 left-0 right-0 p-4">
                <h3 className="font-bold text-white text-sm sm:text-base drop-shadow-md flex items-center gap-2">
                  {service.titre}
                  <ShieldCheck className="h-4 w-4 text-emerald-400 opacity-80" />
                </h3>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}