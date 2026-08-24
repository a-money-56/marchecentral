"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

// Formatage automatique du numéro camerounais : 237 + 9 chiffres
function formaterTelephoneCam(raw: string): string {
  const d = raw.replace(/\D/g, "");
  if (d.startsWith("237")) return d;
  if (d.startsWith("0")) return "237" + d.slice(1);
  if (d.length === 9) return "237" + d;
  return d;
}

type InfoCommande = { montant: number };

export function BoutonPaiementFlottant() {
  const pathname = usePathname();
  const [ouvert, setOuvert] = useState(false);
  const [reference, setReference] = useState("");
  const [nom, setNom] = useState("");
  const [telephone, setTelephone] = useState("");
  const [info, setInfo] = useState<InfoCommande | null>(null);
  const [erreur, setErreur] = useState("");
  const [verification, setVerification] = useState(false);
  const [chargement, setChargement] = useState(false);

  const masquer =
    pathname?.startsWith("/admin") || pathname?.startsWith("/connexion-admin");

  useEffect(() => {
    setOuvert(false);
  }, [pathname]);

  async function verifierReference(ref: string) {
    setVerification(true);
    setErreur("");
    setInfo(null);
    try {
      const res = await fetch(
        `/api/paiement/info?ref=${encodeURIComponent(ref.trim())}`,
      );
      const data = await res.json();
      if (!res.ok) setErreur(data.error ?? "Référence introuvable");
      else setInfo(data);
    } catch {
      setErreur("Erreur de vérification");
    } finally {
      setVerification(false);
    }
  }

  async function payer() {
    const telFormate = formaterTelephoneCam(telephone);
    if (telFormate.length !== 12) {
      setErreur("Numéro invalide — 9 chiffres attendus (ex. 656 65 30 38)");
      return;
    }
    setChargement(true);
    setErreur("");

    try {
      // Formater le numéro : retirer espaces et +, ajouter 237 si nécessaire
      let telFormate = telephone.replace(/[\s+]/g, "");
      if (telFormate.startsWith("0")) {
        telFormate = "237" + telFormate.substring(1);
      } else if (!telFormate.startsWith("237")) {
        telFormate = "237" + telFormate;
      }

      const res = await fetch("/api/paiement/initier", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reference: reference.trim(),
          nom,
          telephone: telFormate,
        }),
      });
      const data = await res.json();
if (!res.ok || !data.payment_url) {
  console.error("Erreur paiement:", data);
  const msgDetail =
    data.details?.details?.errors
      ? Object.entries(data.details.details.errors)
          .map(([k, v]: any) => `${k}: ${Array.isArray(v) ? v.join(", ") : v}`)
          .join(" · ")
      : data.details?.details?.message ?? data.error ?? "Erreur inconnue";
  setErreur(msgDetail);
  setChargement(false);
  return;
}
      window.location.href = data.payment_url;
    } 
    catch {
      setErreur("Erreur réseau");
      setChargement(false);
    }
  }

  if (masquer) return null;

  return (
    <>
      {/* ===== Bouton flottant 💳 ===== */}
      <button
        type="button"
        onClick={() => setOuvert(true)}
        aria-label="Payer une commande"
        className="group fixed bottom-5 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full border border-white/20 bg-gradient-to-br from-emerald-500 to-emerald-700 text-white shadow-lg shadow-emerald-600/30 backdrop-blur-md transition-all duration-300 hover:scale-110 hover:shadow-xl hover:shadow-emerald-500/40 active:scale-95"
      >
        <span className="pointer-events-none absolute inset-0 rounded-full bg-emerald-400/20 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-6 w-6"
        >
          <rect width="20" height="14" x="2" y="5" rx="2" />
          <line x1="2" x2="22" y1="10" y2="10" />
        </svg>
      </button>

      {/* ===== Fenêtre de paiement (overlay) ===== */}
      {ouvert && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm sm:items-center sm:p-4"
          onClick={() => setOuvert(false)}
        >
          <div
            className="w-full max-w-md animate-slide-up rounded-t-3xl border border-border bg-card/95 p-6 shadow-2xl backdrop-blur-xl sm:rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-500/10">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-4 w-4 text-emerald-600"
                  >
                    <rect width="20" height="14" x="2" y="5" rx="2" />
                    <line x1="2" x2="22" y1="10" y2="10" />
                  </svg>
                </div>
                <p className="text-base font-semibold">Payer une commande</p>
              </div>
              <button
                type="button"
                onClick={() => setOuvert(false)}
                aria-label="Fermer"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-muted text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              {/* Référence commande */}
              <div className="space-y-1.5">
                <label className="text-sm font-medium">
                  Référence de la commande
                </label>
                <div className="flex gap-2">
                  <input
                    value={reference}
                    onChange={(e) => {
                      setReference(e.target.value.toUpperCase());
                      setInfo(null);
                    }}
                    placeholder="Ex. A1B2C3"
                    maxLength={8}
                    className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm uppercase tracking-widest focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                  />
                  <button
                    type="button"
                    disabled={verification || reference.trim().length < 4}
                    onClick={() => verifierReference(reference)}
                    className="shrink-0 rounded-lg bg-muted px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground disabled:opacity-50"
                  >
                    {verification ? "…" : "Vérifier"}
                  </button>
                </div>
              </div>

              {/* Montant verrouillé */}
              {info && (
                <div className="flex items-center justify-between rounded-xl border border-emerald-500/30 bg-emerald-500/5 px-4 py-3">
                  <span className="text-sm text-muted-foreground">
                    Montant à payer 🔒
                  </span>
                  <span className="text-lg font-bold text-emerald-600">
                    {info.montant.toLocaleString("fr-FR")} FCFA
                  </span>
                </div>
              )}

              {/* Nom du déposeur */}
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Nom du déposeur</label>
                <input
                  value={nom}
                  onChange={(e) => setNom(e.target.value)}
                  placeholder="Ex. Aline Nguema"
                  className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                />
              </div>

              {/* Téléphone Mobile Money */}
              <div className="space-y-1.5">
                <label className="text-sm font-medium">
                  Téléphone Mobile Money
                </label>
                <input
                  value={telephone}
                  onChange={(e) =>
                    setTelephone(e.target.value.replace(/[^\d\s]/g, ""))
                  }
                  placeholder="Ex. 656 65 30 38"
                  inputMode="tel"
                  className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                />
                <p className="text-xs text-muted-foreground">
                  {telephone.replace(/\D/g, "").length >= 9
                    ? `Sera envoyé : ${formaterTelephoneCam(telephone)}`
                    : "9 chiffres attendus — le 237 est ajouté automatiquement"}
                </p>
              </div>

              {/* Bouton Payer */}
              <button
                type="button"
                disabled={!info || !nom.trim() || !telephone.trim() || chargement}
                onClick={payer}
                className="w-full rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-700 py-3 text-sm font-semibold text-white shadow-md shadow-emerald-600/20 transition-all duration-300 hover:shadow-lg hover:shadow-emerald-500/30 hover:brightness-110 active:scale-[0.98] disabled:opacity-50 disabled:hover:brightness-100"
              >
                {chargement
                  ? "Ouverture du paiement…"
                  : info
                    ? `Payer ${info.montant.toLocaleString("fr-FR")} FCFA`
                    : "Payer"}
              </button>

              {erreur && (
                <p className="text-center text-sm text-destructive">{erreur}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}