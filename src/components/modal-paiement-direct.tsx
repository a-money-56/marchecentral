"use client";

import { useState } from "react";
import { X } from "lucide-react";

type ModalPaiementDirectProps = {
  isOpen: boolean;
  onClose: () => void;
  annonce: {
    id: string;
    nom_produit: string;
    prix_vente: number;
  };
  quantite: number;
};

function formaterTelephoneCam(raw: string): string {
  const d = raw.replace(/\D/g, "");
  if (d.startsWith("237")) return d;
  if (d.startsWith("0")) return "237" + d.slice(1);
  if (d.length === 9) return "237" + d;
  return d;
}

export function ModalPaiementDirect({ isOpen, onClose, annonce, quantite }: ModalPaiementDirectProps) {
  const [nom, setNom] = useState("");
  const [telephone, setTelephone] = useState("");
  const [erreur, setErreur] = useState("");
  const [chargement, setChargement] = useState(false);

  if (!isOpen) return null;

  const montantTotal = annonce.prix_vente * quantite;

  async function payer() {
    const telFormate = formaterTelephoneCam(telephone);
    if (telFormate.length !== 12) {
      setErreur("Numéro invalide — 9 chiffres attendus (ex. 690 87 40 86)");
      return;
    }
    if (!nom.trim()) {
      setErreur("Veuillez entrer votre nom.");
      return;
    }

    setChargement(true);
    setErreur("");

    try {
      const res = await fetch("/api/paiement/initier", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          reference: `DIRECT-${annonce.id}-${Date.now()}`, 
          annonce_id: annonce.id,       // <-- AJOUTÉ
          quantite: quantite,           // <-- AJOUTÉ
          nom: nom.trim(), 
          telephone: telFormate,
          montant: montantTotal,
          produit: annonce.nom_produit
        }),
      });


      const data = await res.json();
      
      if (!res.ok || !data.payment_url) {
        const msgDetail = data.details?.details?.errors
          ? Object.entries(data.details.details.errors).map(([k, v]: any) => `${k}: ${Array.isArray(v) ? v.join(", ") : v}`).join(" · ")
          : data.details?.details?.message ?? data.error ?? "Erreur inconnue";
        setErreur(msgDetail);
        setChargement(false);
        return;
      }

      window.location.href = data.payment_url;
    } catch {
      setErreur("Erreur réseau. Veuillez réessayer.");
      setChargement(false);
    }
  }

  return (
    // MODIFICATION ICI : z-[100000] pour être strictement au-dessus de la barre mobile (z-[10000])
    <div className="fixed inset-0 z-[1000000] flex items-end justify-center bg-black/60 backdrop-blur-sm sm:items-center sm:p-4" onClick={onClose}>
      <div className="w-full max-w-md animate-slide-up rounded-t-3xl border border-border bg-card p-6 shadow-2xl sm:rounded-3xl" onClick={(e) => e.stopPropagation()}>
        
        <div className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-500/10">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4 text-emerald-600">
                <rect width="20" height="14" x="2" y="5" rx="2" />
                <line x1="2" x2="22" y1="10" y2="10" />
              </svg>
            </div>
            <p className="text-base font-semibold">Paiement sécurisé</p>
          </div>
          <button type="button" onClick={onClose} className="flex h-8 w-8 items-center justify-center rounded-full bg-muted text-muted-foreground hover:bg-accent hover:text-foreground">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mb-5 rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4">
          <p className="text-sm font-medium text-slate-900 line-clamp-2">{annonce.nom_produit}</p>
          <div className="mt-2 flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Quantité : {quantite}</span>
            <span className="text-lg font-bold text-emerald-600">{montantTotal.toLocaleString("fr-FR")} FCFA</span>
          </div>
        </div>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-sm font-medium">Votre nom</label>
            <input 
              value={nom} 
              onChange={(e) => { setNom(e.target.value); setErreur(""); }} 
              placeholder="Ex. Aline Nguema" 
              className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50" 
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium">Téléphone Mobile Money</label>
            <input 
              value={telephone} 
              onChange={(e) => { setTelephone(e.target.value.replace(/[^\d\s]/g, "")); setErreur(""); }} 
              placeholder="Ex. 690 87 40 86" 
              inputMode="tel" 
              className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50" 
            />
            <p className="text-xs text-muted-foreground">
              {telephone.replace(/\D/g, "").length >= 9 ? `Sera envoyé : ${formaterTelephoneCam(telephone)}` : "9 chiffres attendus — le 237 est ajouté automatiquement"}
            </p>
          </div>

          <button 
            type="button" 
            disabled={chargement || !nom.trim() || !telephone.trim()} 
            onClick={payer} 
            className="w-full rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-700 py-3 text-sm font-semibold text-white shadow-md shadow-emerald-600/20 transition-all duration-300 hover:shadow-lg hover:shadow-emerald-500/30 hover:brightness-110 active:scale-[0.98] disabled:opacity-50 disabled:hover:brightness-100"
          >
            {chargement ? "Ouverture du paiement…" : `Payer ${montantTotal.toLocaleString("fr-FR")} FCFA`}
          </button>

          {erreur && <p className="text-center text-sm text-destructive">{erreur}</p>}
        </div>
      </div>
    </div>
  );
}