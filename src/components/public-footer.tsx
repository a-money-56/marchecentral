"use client";

import { formatPhoneNumber } from "@/lib/formatters";
import Link from "next/link";
import { CATEGORIES, getCategoryName } from "@/lib/categories";
import { useLanguage } from "@/context/language-context";
import { TrendingUp, Handshake, Megaphone } from "lucide-react";
import { ScrollToTop } from "@/components/scroll-to-top";

const ENTREPRISES_PARTENAIRES = [
  "ElecPro SARL", "BTP Solutions", "Plomberie Express", "TechnoCom Networks",
  "Énergie Plus", "Construction Pro", "Réseaux & Câbles", "Matériel Électrique CM",
  "BâtiTech", "Connectivité Plus",
];

export function PublicFooter() {
  const { t, lang } = useLanguage();
  const f = t.footer;

  // Constantes pour l'affichage visuel formaté
  const phone1Display = formatPhoneNumber("237690874086");
  const phone2Display = formatPhoneNumber("237682835427");

  return (
    <footer className="mt-12 border-t border-zinc-800 bg-zinc-950 text-zinc-400 relative">
      {/* Bandeau Partenaires */}
      <div className="border-b border-zinc-800 bg-zinc-900/30 py-6">
        <div className="mx-auto max-w-7xl px-4">
          <p className="mb-4 text-center text-xs font-semibold uppercase tracking-wider text-zinc-500">{f.trust}</p>
          <div className="relative overflow-hidden">
            <div className="pointer-events-none absolute left-0 top-0 z-10 h-full w-16 bg-gradient-to-r from-zinc-950 to-transparent" />
            <div className="pointer-events-none absolute right-0 top-0 z-10 h-full w-16 bg-gradient-to-l from-zinc-950 to-transparent" />
            <div className="flex animate-marquee gap-8 whitespace-nowrap">
              {[...ENTREPRISES_PARTENAIRES, ...ENTREPRISES_PARTENAIRES].map((nom, i) => (
                <div key={i} className="flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900/50 px-4 py-2 transition-all hover:border-zinc-700 hover:bg-zinc-800">
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/20 text-xs font-bold text-primary">{nom.charAt(0)}</div>
                  <span className="text-sm font-medium text-zinc-300">{nom}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Mission & Valeurs */}
      <div className="border-b border-zinc-800 bg-zinc-900/20 py-12">
        <div className="mx-auto max-w-4xl px-4 text-center">
          <h3 className="text-2xl font-bold text-zinc-100 md:text-3xl">
            {f.mission} — <span className="text-primary">{f.missionHighlight}</span>
          </h3>
          <p className="mt-4 text-base text-zinc-400 md:text-lg leading-relaxed">
            Tout ce que vous cherchez, au meilleur prix, partout au Cameroun.
          </p>
          <div className="mt-8 grid gap-6 sm:grid-cols-3">
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-5">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 mx-auto"><TrendingUp className="h-5 w-5 text-primary" /></div>
              <p className="text-sm font-semibold text-zinc-100">{f.free}</p>
              <p className="mt-1 text-xs text-zinc-500">{f.freeDesc}</p>
            </div>
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-5">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 mx-auto"><Handshake className="h-5 w-5 text-primary" /></div>
              <p className="text-sm font-semibold text-zinc-100">{f.broker}</p>
              <p className="mt-1 text-xs text-zinc-500">{f.brokerDesc}</p>
            </div>
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-5">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 mx-auto"><Megaphone className="h-5 w-5 text-primary" /></div>
              <p className="text-sm font-semibold text-zinc-100">{f.marketing}</p>
              <p className="mt-1 text-xs text-zinc-500">{f.marketingDesc}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Liens & Contact */}
      <div className="mx-auto max-w-7xl px-4 py-12">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Colonne Marque */}
          <div>
            <p className="text-xl font-black tracking-tight text-zinc-100">marche<span className="text-primary">central</span></p>
            <p className="mt-3 text-sm text-zinc-400 leading-relaxed">La place de marché de référence au Cameroun.</p>
            <div className="mt-5 flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-green-500/10">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4 text-green-500"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /><path d="m9 12 2 2 4-4" /></svg>
              </div>
              <p className="text-xs font-medium text-zinc-400">{f.verifiedSellers}</p>
            </div>
          </div>

          {/* Colonne Catégories */}
          <div>
            <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-zinc-500">{f.categories}</p>
            <ul className="space-y-3">
              {CATEGORIES.slice(0, 5).map((cat) => (
                <li key={cat}>
                  <Link href={`/recherche?categorie=${encodeURIComponent(cat)}`} className="group flex items-center gap-2 text-sm text-zinc-400 transition-colors hover:text-primary">
                    <span className="h-1.5 w-1.5 rounded-full bg-zinc-700 transition-all group-hover:h-2 group-hover:w-2 group-hover:bg-primary" />
                    {getCategoryName(cat, lang)}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/recherche" className="group flex items-center gap-2 text-sm font-medium text-primary hover:underline">
                  {f.seeAll}
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-3 w-3 transition-transform group-hover:translate-x-1"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg>
                </Link>
              </li>
            </ul>
          </div>

          {/* Colonne Informations */}
          <div>
            <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-zinc-500">{f.info}</p>
            <ul className="space-y-3">
              {[f.howItWorks, f.becomeSeller, "Demander un devis", f.myAccount, f.myCatalog].map((item, idx) => {
                const hrefs = ["/", "/boutique/nouvelle", "/devis", "/profil", "/catalogue"];
                return (
                  <li key={idx}>
                    <Link href={hrefs[idx]} className="group flex items-center gap-2 text-sm text-zinc-400 transition-colors hover:text-primary">
                      <span className="h-1.5 w-1.5 rounded-full bg-zinc-700 transition-all group-hover:h-2 group-hover:w-2 group-hover:bg-primary" />
                      {item}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Colonne Contact */}
          <div>
            <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-zinc-500">{f.contact}</p>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mt-0.5 h-4 w-4 shrink-0 text-red-500"><path d="M20 10c0 7-8 13-8 13s-8-6-8-13a8 8 0 0 1 16 0z" /><circle cx="12" cy="10" r="3" /></svg>
                <div>
                  <p className="text-sm font-semibold text-zinc-200">De-Lect Sarl</p>
                  <p className="text-xs text-zinc-500">Douala, Cameroun</p>
                </div>
              </div>
              
              <div className="space-y-3">
                {/* Téléphone 1 : Lien tel: PUR, Affichage FORMATÉ */}
                <a href="tel:+237690874086" className="flex items-center gap-2 text-sm text-zinc-400 transition-colors hover:text-primary">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4 shrink-0 text-green-500"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" /></svg>
                  {phone1Display}
                </a>

                {/* Téléphone 2 : Lien tel: PUR, Affichage FORMATÉ */}
                <a href="tel:+237682835427" className="flex items-center gap-2 text-sm text-zinc-400 transition-colors hover:text-primary">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4 shrink-0 text-green-500"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" /></svg>
                  {phone2Display}
                </a>

                {/* Email */}
                <a href="mailto:marchecentralcm@gmail.com" className="flex items-center gap-2 text-sm text-zinc-400 transition-colors hover:text-primary">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4 shrink-0 text-blue-500"><rect width="20" height="16" x="2" y="4" rx="2" /><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" /></svg>
                  marchecentralcm@gmail.com
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Copyright & Statut */}
        <div className="mt-10 border-t border-zinc-800 pt-6">
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <p className="text-xs text-zinc-600">© {new Date().getFullYear()} {f.copyright}</p>
            <div className="flex items-center gap-1.5">
              <div className="h-2 w-2 animate-pulse rounded-full bg-green-500" />
              <span className="text-xs text-zinc-500">{f.activePlatform}</span>
            </div>
          </div>
        </div>
      </div>
      
      {/* Bouton Scroll to Top intégré au footer */}
      <ScrollToTop />
    </footer>
  );
}