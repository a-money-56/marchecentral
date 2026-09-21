"use client";

import { useLanguage } from "@/context/language-context";
import Link from "next/link";

type Props = {
  sectionKey: "discoverSellers" | "recommended" | "mostDemanded" | "allProducts";
  total?: number;
  lienVoirPlus?: string;
  fullBleed?: boolean;
};

export function SectionBannerClient({ sectionKey, total = 0, lienVoirPlus = "/recherche", fullBleed = false }: Props) {
  const { t } = useLanguage();
  const home = t.home;

  const titres: Record<string, string> = {
    discoverSellers: home.discoverSellers,
    recommended: home.recommended,
    mostDemanded: home.mostDemanded,
    allProducts: home.allProducts,
  };

  const sousTitres: Record<string, string> = {
    discoverSellers: home.discoverSellersSub,
    recommended: home.recommendedSub,
    mostDemanded: home.mostDemandedSub,
    allProducts: home.allProductsSub(total),
  };

  return (
    <div
      className={`flex items-center justify-between gap-3 mb-4 ${
        fullBleed ? "-mx-4 sm:-mx-6 px-4 sm:px-6" : ""
      }`}
    >
      <div className="min-w-0 flex-1">
        <h2 className="text-lg sm:text-xl font-bold text-slate-900 truncate">
          {titres[sectionKey]}
        </h2>
        {sousTitres[sectionKey] && (
          <p className="text-xs sm:text-sm text-slate-600 truncate">
            {sousTitres[sectionKey]}
          </p>
        )}
      </div>
      <Link
        href={lienVoirPlus}
        className="shrink-0 text-sm font-semibold text-primary hover:text-primary/80 transition-colors touch-manipulation flex items-center gap-1"
      >
        Voir Plus
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
          <path d="M5 12h14" />
          <path d="m12 5 7 7-7 7" />
        </svg>
      </Link>
    </div>
  );
}