"use client";

import { useState, type FormEvent } from "react";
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

function normalizePhone(raw: string): string {
  const cleaned = raw.replace(/[\s.-]/g, "");
  if (cleaned.startsWith("+")) return cleaned;
  if (cleaned.startsWith("237")) return `+${cleaned}`;
  return `+237${cleaned}`;
}

export default function AuthPage() {
  const router = useRouter();
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  async function sendOtp(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const res = await fetch("/api/auth/otp/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone }),
    });

    const data = await res.json();

    if (!res.ok) {
      setError(data.error || "Erreur lors de l'envoi du code");
    } else {
      setStep("otp");
      setInfo("Code envoyé par SMS. Saisis-le ci-dessous.");
    }
    setLoading(false);
  }

  async function verifyOtp(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const res = await fetch("/api/auth/otp/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone, code: otp.trim() }),
    });

    const data = await res.json();

    if (!res.ok) {
      setError(data.error || "Code invalide");
    } else {
      router.push("/profil");
      router.refresh();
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
              {step === "phone" ? "Connexion / Inscription" : "Vérification SMS"}
            </CardTitle>
            <CardDescription>
              {step === "phone"
                ? "Un seul compte pour acheter et vendre. Vérification par code SMS."
                : `Code envoyé au ${normalizePhone(phone)}.`}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {step === "phone" ? (
              <form onSubmit={sendOtp} className="space-y-4">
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
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? "Envoi du code…" : "Recevoir le code SMS"}
                </Button>
              </form>
            ) : (
              <form onSubmit={verifyOtp} className="space-y-4">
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
                    setStep("phone");
                    setOtp("");
                    setError("");
                    setInfo("");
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
      </div>
    </main>
  );
}