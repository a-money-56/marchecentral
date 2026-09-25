"use client";

import { useState } from "react";
import { ShieldCheck, RefreshCcw, X } from "lucide-react";
import { useLanguage } from "@/context/language-context";

export function TrustBadges() {
  const { t, lang } = useLanguage();
  const [activeModal, setActiveModal] = useState<'payment' | 'refund' | null>(null);

  return (
    <>
      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={() => setActiveModal('payment')}
          className="flex items-center gap-2 p-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 transition-colors cursor-pointer text-left w-full"
        >
          <ShieldCheck className="h-5 w-5 text-emerald-600 shrink-0" />
          <span className="text-xs font-semibold text-slate-700">{t.productDetail.securePayment}</span>
        </button>
        <button
          onClick={() => setActiveModal('refund')}
          className="flex items-center gap-2 p-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 transition-colors cursor-pointer text-left w-full"
        >
          <RefreshCcw className="h-5 w-5 text-blue-600 shrink-0" />
          <span className="text-xs font-semibold text-slate-700">{t.productDetail.refund}</span>
        </button>
      </div>

      {activeModal && (
        <div
          className="fixed inset-0 z-[100001] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          onClick={() => setActiveModal(null)}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-900">
                {activeModal === 'payment' ? t.productDetail.securePayment : t.productDetail.refund}
              </h3>
              <button onClick={() => setActiveModal(null)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">
              {activeModal === 'payment'
                ? (lang === 'fr' ? "Réglez vos achats via notre solution de paiement central-pay. Gardez vos preuves de factures pdf." : "Pay for your purchases via our central-pay payment solution. Keep your pdf invoice proofs.")
                : (lang === 'fr' ? "90% de la somme remboursée sous 3 jours après livraison." : "90% of the amount refunded within 3 days after delivery.")}
            </p>
            <button
              onClick={() => setActiveModal(null)}
              className="mt-6 w-full rounded-lg bg-primary py-2.5 text-sm font-semibold text-white hover:bg-primary/90 transition-colors"
            >
              {lang === 'fr' ? "Compris" : "Understood"}
            </button>
          </div>
        </div>
      )}
    </>
  );
}