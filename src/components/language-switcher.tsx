"use client";

import { useLanguage } from "@/context/language-context";

export function LanguageSwitcher() {
  const { lang, setLang } = useLanguage();

  const toggleLang = () => {
    setLang(lang === "fr" ? "en" : "fr");
  };

  return (
    <button
      onClick={toggleLang}
      className="flex items-center justify-center rounded-full p-1.5 transition-colors hover:bg-white/10 active:scale-95 touch-manipulation"
      aria-label={lang === "fr" ? "Switch to English" : "Passer en français"}
      title={lang === "fr" ? "English" : "Français"}
    >
      {lang === "fr" ? (
        <svg viewBox="0 0 60 40" className="h-4 w-6 md:h-5 md:w-7 shadow-sm rounded-sm" xmlns="http://www.w3.org/2000/svg">
          <rect width="20" height="40" fill="#002395" />
          <rect x="20" width="20" height="40" fill="#FFFFFF" />
          <rect x="40" width="20" height="40" fill="#ED2939" />
        </svg>
      ) : (
        <svg viewBox="0 0 60 40" className="h-4 w-6 md:h-5 md:w-7 shadow-sm rounded-sm" xmlns="http://www.w3.org/2000/svg">
          <rect width="60" height="40" fill="#012169" />
          <path d="M0,0 L60,40 M60,0 L0,40" stroke="#FFFFFF" strokeWidth="6" />
          <path d="M0,0 L60,40 M60,0 L0,40" stroke="#C8102E" strokeWidth="3" />
          <path d="M30,0 L30,40 M0,20 L60,20" stroke="#FFFFFF" strokeWidth="8" />
          <path d="M30,0 L30,40 M0,20 L60,20" stroke="#C8102E" strokeWidth="4" />
        </svg>
      )}
    </button>
  );
}