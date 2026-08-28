"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createBrowserClient } from "@supabase/ssr";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Eye, EyeOff } from "lucide-react";

const supabase = createBrowserClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

type Mode = "login" | "signup";

export default function AuthPage() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("login");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  function normalizePhone(raw: string): string {
    const cleaned = raw.replace(/[\s.-]/g, "");
    if (cleaned.startsWith("+")) return cleaned;
    if (cleaned.startsWith("237")) return `+${cleaned}`;
    return `+237${cleaned}`;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    const phoneNormalized = phone ? normalizePhone(phone) : "";

    if (mode === "login") {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (signInError) {
        setError("Email ou mot de passe incorrect.");
      } else {
        setMessage("Connexion réussie ! Redirection...");
        window.location.href = "/profil";
      }
    } else {
      if (!phoneNormalized) {
        setError("Le numéro de téléphone est obligatoire.");
        setLoading(false);
        return;
      }

      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          email, 
          password, 
          telephone: phoneNormalized 
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Erreur lors de l'inscription");
      } else {
        setMessage("Compte créé avec succès ! Vous pouvez vous connecter.");
        setMode("login");
        setEmail("");
        setPassword("");
        setPhone("");
      }
    }
    setLoading(false);
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden">
      
      {/* 1. IMAGE D'ARRIÈRE-PLAN + ASSOMBRISSEMENT */}
      <div 
        className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat"
        // ⚠️ REMPLACE 'fond-auth.jpg' PAR LE NOM EXACT DE TON IMAGE SI DIFFÉRENT
        style={{ backgroundImage: "url('/fond-auth.jpg')" }} 
      >
        {/* Calque noir semi-transparent pour assombrir l'image (70% d'opacité) */}
        <div className="absolute inset-0 bg-black/70" />
      </div>

      {/* 2. CONTENU DU FORMULAIRE (z-10 pour rester au-dessus de l'image) */}
      <div className="relative z-10 w-full max-w-md p-4">
        <div className="mb-6 text-center">
          <span className="text-3xl font-extrabold tracking-tight text-white drop-shadow-md">
            <span className="text-white">marche</span>
            <span className="text-primary">central</span>
          </span>
          <p className="mt-2 text-sm text-gray-300 drop-shadow-sm">
            Tout ce que tu recherches sur une page
          </p>
        </div>

        <Card className="border-border/50 bg-card/95 backdrop-blur-sm shadow-2xl">
          <CardHeader>
            <div className="flex gap-2 mb-4">
              <Button
                variant={mode === "login" ? "default" : "ghost"}
                className="flex-1"
                onClick={() => { setMode("login"); setError(""); setMessage(""); }}
              >
                Se connecter
              </Button>
              <Button
                variant={mode === "signup" ? "default" : "ghost"}
                className="flex-1"
                onClick={() => { setMode("signup"); setError(""); setMessage(""); }}
              >
                S'inscrire
              </Button>
            </div>
            <CardTitle className="sr-only">Authentification</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              
              <div className="space-y-2">
                <label className="text-sm font-medium">Adresse Email</label>
                <Input
                  type="email"
                  placeholder="exemple@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              {mode === "signup" && (
                <div className="space-y-2">
                  <label className="text-sm font-medium">Numéro de Téléphone</label>
                  <Input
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
              )}

              <div className="space-y-2">
                <label className="text-sm font-medium">Mot de passe</label>
                <div className="relative">
                  <Input
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={6}
                    className="pr-10"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                    onClick={() => setShowPassword(!showPassword)}
                    tabIndex={-1}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4 text-muted-foreground" />
                    ) : (
                      <Eye className="h-4 w-4 text-muted-foreground" />
                    )}
                    <span className="sr-only">
                      {showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                    </span>
                  </Button>
                </div>
              </div>

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Chargement..." : mode === "login" ? "Se connecter" : "Créer mon compte"}
              </Button>
            </form>

            {error && (
              <p className="mt-4 text-center text-sm text-destructive font-medium bg-destructive/10 py-2 rounded-md">
                {error}
              </p>
            )}
            {message && (
              <p className="mt-4 text-center text-sm text-primary font-medium bg-primary/10 py-2 rounded-md">
                {message}
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  );
}