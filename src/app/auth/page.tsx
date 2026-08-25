"use client";

import { useState, useEffect, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { RecaptchaVerifier, signInWithPhoneNumber } from "firebase/auth";
import { auth } from "@/lib/firebase";

declare global {
  interface Window {
    recaptchaVerifier: any;
    recapchaVerifier?: any;
  }
}

type Canal = "sms" | "whatsapp";
type Etape = "phone" | "otp";

function normalizePhone(raw: string): string {
  const cleaned = raw.replace(/[\s.-]/g, "");
  if (cleaned.startsWith("+")) return cleaned;
  if (cleaned.startsWith("237")) return `+${cleaned}`;
  return `+237${cleaned}`;
}

export default function AuthPage() {
  const router = useRouter();
  const [etape, setEtape] = useState<Etape>("phone");
  const [canal, setCanal] = useState<Canal>("sms");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [confirmationResult, setConfirmationResult] = useState<any>(null);

  // Initialiser le reCAPTCHA UNE SEULE FOIS via useEffect
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.recaptchaVerifier) return;

    window.recaptchaVerifier = new RecaptchaVerifier(
      auth,
      "recaptcha-container",
      {
        size: "invisible",
        callback: () => {},
        "expired-callback": () => {
          setError("reCAPTCHA expiré. Réessayez.");
        },
      },
    );

return () => {
  // Ne pas clear() le reCAPTCHA au démontage : le script interne
  // de Google essaierait de manipuler des éléments DOM déjà supprimés
  // et générerait "Cannot read properties of null (reading 'style')".
  // On se contente de libérer notre référence.
  if (window.recaptchaVerifier) {
    window.recaptchaVerifier = null;
  }
};
  }, []);

  async function envoyerCode(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const numeroNormalise = normalizePhone(phone);

    if (canal === "sms") {
      try {
        if (!window.recaptchaVerifier) {
          setError("Initialisation en cours, réessayez dans 1 seconde.");
          setLoading(false);
          return;
        }

        const result = await signInWithPhoneNumber(
          auth,
          numeroNormalise,
          window.recaptchaVerifier,
        );
        setConfirmationResult(result);
        setEtape("otp");
        setInfo("Code envoyé par SMS. Saisis-le ci-dessous.");
      } catch (err: any) {
        console.error("Erreur Firebase :", err);
        
        if (window.recaptchaVerifier) {
          try {
            window.recaptchaVerifier.clear();
          } catch {}
          window.recaptchaVerifier = null;
        }

        if (err.code === "auth/quota-exceeded") {
          const res = await fetch("/api/auth/otp/send", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ phone }),
          });
          const data = await res.json();
          if (!res.ok) {
            setError(data.error || "Erreur lors de l'envoi du code");
          } else {
            setEtape("otp");
            setInfo("Code envoyé par SMS (service de secours). Saisis-le ci-dessous.");
          }
        } else if (err.code === "auth/invalid-phone-number") {
          setError("Numéro de téléphone invalide.");
        } else if (err.code === "auth/too-many-requests") {
          setError("Trop de tentatives. Réessayez dans quelques minutes.");
        } else if (err.code === "auth/operation-not-allowed") {
          setError("Service SMS non disponible pour cette région. Contactez le support.");
        } else {
          setError(`Erreur lors de l'envoi du code (${err.code || "inconnue"}).`);
        }
      }
    } else {
      setError("WhatsApp sera bientôt disponible. Utilisez le SMS pour le moment.");
    }

    setLoading(false);
  }

  async function verifierCode(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const numeroNormalise = normalizePhone(phone);

    if (confirmationResult) {
      try {
        let result;
        try {
          result = await confirmationResult.confirm(otp);
        } catch (confirmErr: any) {
          console.error("Erreur confirmation Firebase :", confirmErr);
          if (confirmErr.code === "auth/code-expired") {
            setError("Code expiré. Renvoyez un nouveau code.");
          } else if (confirmErr.code === "auth/invalid-verification-code") {
            setError("Code invalide. Vérifiez les 6 chiffres.");
          } else if (confirmErr.code === "auth/too-many-requests") {
            setError("Trop de tentatives. Réessayez dans quelques minutes.");
          } else {
            setError(`Code invalide (${confirmErr.code || "erreur"}).`);
          }
          setLoading(false);
          return;
        }

        let idToken: string;
        try {
          idToken = await result.user.getIdToken();
        } catch (tokenErr) {
          console.error("Erreur récupération token :", tokenErr);
          setError("Erreur de validation. Renvoyez un code.");
          setLoading(false);
          return;
        }

        const res = await fetch("/api/auth/verify-firebase", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ idToken, phone: numeroNormalise }),
        });

        let data: any = {};
        const texte = await res.text();
        if (texte) {
          try {
            data = JSON.parse(texte);
          } catch {
            console.error("Réponse backend non-JSON :", texte);
          }
        }

        if (!res.ok) {
          setError(data.error || `Erreur serveur (${res.status})`);
        } else {
          router.push("/profil");
          router.refresh();
        }
      } catch (err: any) {
        console.error("Erreur inattendue vérification Firebase :", err);
        setError("Erreur inattendue. Réessayez.");
      }
    } else {
      const res = await fetch("/api/auth/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, code: otp.trim() }),
      });

      let data: any = {};
      const texte = await res.text();
      if (texte) {
        try {
          data = JSON.parse(texte);
        } catch {}
      }

      if (!res.ok) {
        setError(data.error || "Code invalide");
      } else {
        router.push("/profil");
        router.refresh();
      }
    }

    setLoading(false);
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-muted p-4">
      <div className="w-full max-w-md">
        <div className="mb-6 text-center">
          <span className="text-2xl font-extrabold tracking-tight">
            <span className="text-foreground">marche</span>
            <span className="text-primary">central</span>
          </span>
          <p className="text-sm text-muted-foreground">
            Le matériel professionnel au meilleur prix
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>
              {etape === "phone" ? "Connexion / Inscription" : "Vérification SMS"}
            </CardTitle>
            <CardDescription>
              {etape === "phone"
                ? "Un seul compte pour acheter et vendre. Vérification par code SMS."
                : `Code envoyé au ${normalizePhone(phone)}.`}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {etape === "phone" ? (
              <form onSubmit={envoyerCode} className="space-y-4">
                <div className="space-y-2">
                  <label htmlFor="phone" className="text-sm font-medium">
                    Numéro de téléphone
                  </label>
                  <Input
                    id="phone"
                    type="tel"
                    placeholder="6 90 00 00 00"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                  />
                  <p className="text-xs text-muted-foreground">
                    Indicatif Cameroun (+237) ajouté automatiquement.
                  </p>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">
                    Comment recevoir le code ?
                  </label>
                  <div className="space-y-2">
                    <label className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="canal"
                        value="sms"
                        checked={canal === "sms"}
                        onChange={() => setCanal("sms")}
                      />
                      <span className="text-sm">SMS</span>
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="canal"
                        value="whatsapp"
                        checked={canal === "whatsapp"}
                        onChange={() => setCanal("whatsapp")}
                        disabled
                      />
                      <span className="text-sm text-muted-foreground">
                        WhatsApp (bientôt disponible)
                      </span>
                    </label>
                  </div>
                </div>

                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? "Envoi du code…" : "Recevoir le code SMS"}
                </Button>
              </form>
            ) : (
              <form onSubmit={verifierCode} className="space-y-4">
                <div className="space-y-2">
                  <label htmlFor="otp" className="text-sm font-medium">
                    Code à 6 chiffres
                  </label>
                  <Input
                    id="otp"
                    inputMode="numeric"
                    maxLength={6}
                    placeholder="••••••"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    required
                  />
                </div>
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? "Vérification…" : "Se connecter"}
                </Button>
                <button
                  type="button"
                  className="w-full text-center text-sm text-muted-foreground hover:underline"
                  onClick={() => {
                    setEtape("phone");
                    setOtp("");
                    setError("");
                    setInfo("");
                    setConfirmationResult(null);
                  }}
                >
                  Changer de numéro
                </button>
              </form>
            )}

            {info && (
              <p className="mt-4 text-center text-sm text-primary">{info}</p>
            )}
            {error && (
              <p className="mt-4 text-center text-sm text-destructive">{error}</p>
            )}
          </CardContent>
        </Card>

        {/* IMPORTANT : ce div est TOUJOURS présent dans le DOM, en dehors du bloc conditionnel.
            Le reCAPTCHA invisible n'a besoin d'aucun style visible, mais doit rester dans le DOM. */}
        <div id="recaptcha-container"></div>
      </div>
    </main>
  );
}