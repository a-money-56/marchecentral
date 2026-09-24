"use client";

import { MessageCircle, Shield, Award, CheckCircle, ArrowRight, Phone } from "lucide-react";
import Link from "next/link";
import { useLanguage } from "@/context/language-context";

export function CoupsDeCoeur() {
  const { t, lang } = useLanguage();
  
  const numeroWhatsApp = "237690874086";
  const numeroTelephone = "+237690874086";
  
  // Message WhatsApp adapté à la langue choisie
  const texteWhatsApp = lang === 'fr' 
    ? "Bonjour, je suis intéressé par vos produits/services sur Marché Central"
    : "Hello, I am interested in your products/services on Marché Central";
    
  const lienWhatsApp = `https://wa.me/${numeroWhatsApp}?text=${encodeURIComponent(texteWhatsApp)}`;

  return (
    <section className="w-full bg-slate-50 border-y border-slate-200 py-12 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid lg:grid-cols-2 gap-10 items-center">

          {/* Colonne gauche - Arguments professionnels */}
          <div className="space-y-6">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wider text-emerald-600 mb-2">
                {t.home.whyMC}
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-4 leading-tight">
                {t.home.whyMCSub}
              </h2>
              <p className="text-base text-slate-600 leading-relaxed">
                {t.home.whyMCDesc}
              </p>
            </div>

            <div className="space-y-4">
              <div className="flex items-start gap-4">
                <div className="flex items-center justify-center h-10 w-10 rounded-lg bg-emerald-100 shrink-0">
                  <Shield className="h-5 w-5 text-emerald-700" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900">{t.home.verifiedSellersTitle}</h3>
                  <p className="text-sm text-slate-600">{t.home.verifiedSellersDesc}</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="flex items-center justify-center h-10 w-10 rounded-lg bg-blue-100 shrink-0">
                  <Award className="h-5 w-5 text-blue-700" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900">{t.home.negotiatedPricesTitle}</h3>
                  <p className="text-sm text-slate-600">{t.home.negotiatedPricesDesc}</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="flex items-center justify-center h-10 w-10 rounded-lg bg-amber-100 shrink-0">
                  <CheckCircle className="h-5 w-5 text-amber-700" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900">{t.home.secureTransactionTitle}</h3>
                  <p className="text-sm text-slate-600">{t.home.secureTransactionDesc}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Colonne droite - Call-to-action WhatsApp */}
          <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm">
            <div className="flex items-center gap-3 mb-6">
              <div className="flex items-center justify-center h-12 w-12 rounded-full bg-emerald-600">
                <MessageCircle className="h-6 w-6 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-900">{t.home.needHelp}</h3>
                <p className="text-sm text-slate-500">{t.home.needHelpSub}</p>
              </div>
            </div>

            <p className="text-slate-600 mb-6 leading-relaxed">
              {t.home.needHelpDesc}
            </p>

            <div className="space-y-3">
              <Link
                href={lienWhatsApp}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center justify-center gap-3 w-full px-6 py-3.5 rounded-lg bg-emerald-600 text-white font-semibold hover:bg-emerald-700 transition-all active:scale-[0.98]"
              >
                <MessageCircle className="h-5 w-5" />
                <span>{t.home.contactWhatsApp}</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>

              <a
                href={`tel:${numeroTelephone}`}
                className="flex items-center justify-center gap-3 w-full px-6 py-3.5 rounded-lg bg-slate-100 text-slate-700 font-semibold hover:bg-slate-200 transition-all active:scale-[0.98]"
              >
                <Phone className="h-5 w-5" />
                <span>690 87 40 86</span>
              </a>
            </div>

            <div className="mt-6 pt-6 border-t border-slate-100 flex items-center gap-2 text-xs text-slate-500">
              <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>{t.home.serviceHours}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}