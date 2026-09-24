"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/context/language-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Message = {
  id: string;
  role: "agent" | "client";
  contenu: string;
  created_at: string;
};

type Props = {
  annonceId: string;
  nomProduit: string;
  prixVente: number;
  nomBoutique: string;
  termeRecherche: string | null;
};

export function ChatNegociation({
  annonceId,
  nomProduit,
  prixVente,
  nomBoutique,
  termeRecherche,
}: Props) {
  const router = useRouter();
  const { t } = useLanguage();

  const [conversationId, setConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [texte, setTexte] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [demande, setDemande] = useState<{ id: string; numero: string } | null>(null);
  const [prenomAgente, setPrenomAgente] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const isInitializing = useRef(false);

  async function initialiser() {
    if (isInitializing.current) return;
    isInitializing.current = true;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/negociation/init", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ annonceId, termeRecherche }),
      });
      const data = await res.json();
      if (res.ok) {
        setConversationId(data.conversationId);
        setMessages(data.messages);
        setPrenomAgente(data.prenomAgente);
      } else {
        setError(data?.error ?? t.common.error);
      }
    } catch {
      setError(t.chat.connectionImpossible);
    } finally {
      setLoading(false);
      isInitializing.current = false;
    }
  }

  useEffect(() => {
    initialiser();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sending]);

  async function envoyer(e: FormEvent) {
    e.preventDefault();
    if (!conversationId || !texte.trim() || sending) return;
    const contenu = texte.trim();
    setTexte("");
    setSending(true);
    setMessages((m) => [
      ...m,
      { id: `tmp-${Date.now()}`, role: "client", contenu, created_at: new Date().toISOString() },
    ]);
    const res = await fetch("/api/negociation/message", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ conversationId, texte: contenu }),
    });
    const data = await res.json();
    if (res.ok) {
      setMessages((m) => [
        ...m,
        { id: `agent-${Date.now()}`, role: "agent", contenu: data.reponse, created_at: new Date().toISOString() },
      ]);
      if (data.statut === "terminee" && data.numeroAffichage) {
        setDemande({ id: data.demandeId, numero: data.numeroAffichage });
      }
    } else {
      setMessages((m) => [
        ...m,
        { id: `err-${Date.now()}`, role: "agent", contenu: `⚠️ ${data?.error ?? t.common.error}`, created_at: new Date().toISOString() },
      ]);
    }
    setSending(false);
  }

  return (
    <main className="flex min-h-screen flex-col bg-muted">
      <header className="sticky top-0 z-10 border-b border-border bg-card">
        <div className="mx-auto flex max-w-2xl items-center gap-3 px-4 py-3">
          <button
            onClick={() => router.back()}
            className="flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
            aria-label={t.common.back}
          >
            <span className="text-lg">←</span>
            <span className="hidden sm:inline">{t.common.back}</span>
          </button>

          <div>
            <p className="text-sm font-semibold">{t.chat.title}</p>
            <p className="text-xs text-muted-foreground">
              {nomProduit} — {t.product.seller} : {nomBoutique}
            </p>
          </div>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-3 px-4 py-6">
        {loading ? (
          <p className="text-center text-sm text-muted-foreground">
            {t.chat.connecting}
          </p>
        ) : error ? (
          <div className="rounded-lg border border-red-300 bg-red-50 p-4 text-sm text-red-700">
            <p className="font-semibold">{t.chat.connectionError}</p>
            <p className="mt-1">{error}</p>
            <button type="button" onClick={initialiser} className="mt-2 font-medium underline">
              {t.chat.retry}
            </button>
          </div>
        ) : (
          messages.map((m) => (
            <div key={m.id} className={m.role === "client" ? "flex justify-end" : "flex justify-start"}>
              <div className={m.role === "client" ? "max-w-[80%] rounded-2xl bg-primary px-4 py-2 text-sm text-primary-foreground" : "max-w-[80%] rounded-2xl bg-card px-4 py-2 text-sm shadow-sm"}>
                {m.role === "agent" && prenomAgente && (
                  <p className="mb-1 text-xs font-semibold text-primary">
                    {prenomAgente} — Marché Central
                  </p>
                )}
                {m.contenu}
              </div>
            </div>
          ))
        )}
        {sending && (
          <div className="flex justify-start">
            <div className="rounded-2xl bg-card px-4 py-2 text-sm text-muted-foreground shadow-sm">
              {t.chat.writing}
            </div>
          </div>
        )}
        {demande && (
          <div className="rounded-lg border border-primary/30 bg-accent p-4 text-sm text-accent-foreground">
            <p className="font-semibold">{t.chat.requestCreated} {demande.numero} ✅</p>
            <p className="mt-1 text-xs">
              {t.chat.requestCreatedDesc}
            </p>
            <a href={`/demande/${demande.id}`} className="mt-2 inline-block text-sm font-medium text-primary hover:underline">
              {t.chat.trackRequest} →
            </a>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <footer className="sticky bottom-0 border-t border-border bg-card">
        <form onSubmit={envoyer} className="mx-auto flex max-w-2xl gap-2 px-4 py-3">
          <Input
            value={texte}
            onChange={(e) => setTexte(e.target.value)}
            placeholder={t.chat.writeMessage}
            disabled={sending || !!demande}
          />
          <Button type="submit" disabled={sending || !!demande || !texte.trim()}>
            {t.common.send}
          </Button>
        </form>
      </footer>
    </main>
  );
}