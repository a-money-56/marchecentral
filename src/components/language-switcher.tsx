"use client";

import { useLanguage } from "@/context/language-context";
import { Globe } from "lucide-react";

export function LanguageSwitcher() {
  const { lang, setLang } = useLanguage();

  return (
    <button
      onClick={() => setLang(lang === 'fr' ? 'en' : 'fr')}
      className="flex items-center gap-1.5 rounded-full border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs font-bold text-zinc-300 transition-all hover:border-primary hover:text-primary active:scale-95 touch-manipulation"
      aria-label="Changer la langue"
    >
      <Globe className="h-3.5 w-3.5" />
      <span>{lang.toUpperCase()}</span>
    </button>
  );
}