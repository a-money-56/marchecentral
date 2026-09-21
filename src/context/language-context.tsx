"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { Lang, translations } from "@/lib/translations";

type TranslationDict = typeof translations.fr | typeof translations.en;

type LanguageContextType = {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: TranslationDict;
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>('fr');

  useEffect(() => {
    // 1. Lecture au chargement (Cookie prioritaire sur LocalStorage)
    const cookieMatch = document.cookie.match(/(?:^|; )marchecentral_lang=([^;]*)/);
    const savedLang = cookieMatch ? decodeURIComponent(cookieMatch[1]) : localStorage.getItem("marchecentral_lang");
    
    if (savedLang === 'fr' || savedLang === 'en') {
      setLangState(savedLang);
    } else {
      setLangState('fr');
    }
  }, []);

  const setLang = (newLang: Lang) => {
    // 2. Mise à jour des états et stockage
    setLangState(newLang);
    localStorage.setItem("marchecentral_lang", newLang);
    document.cookie = `marchecentral_lang=${newLang}; path=/; max-age=31536000; SameSite=Lax`;
    
    // 3. RECHARGEMENT COMPLET DE LA PAGE
    // Indispensable pour que les Server Components (Page produit, Recherche, etc.)
    // relisent le cookie et se traduisent entièrement.
    window.location.reload();
  };

  const t = translations[lang];

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error("useLanguage must be used within a LanguageProvider");
  return context;
}