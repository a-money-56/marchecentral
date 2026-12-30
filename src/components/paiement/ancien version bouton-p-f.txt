"use client";

import { Phone, ChevronRight } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

export function WhatsappBanner() {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const numeroPrincipal = "237690874086";
  const texteWhatsApp = "Bonjour, je souhaite avoir des informations sur Marché Central";
  const lienWhatsApp = `https://wa.me/${numeroPrincipal}?text=${encodeURIComponent(texteWhatsApp)}`;

  // Le bandeau disparaît complètement sur ces pages
  const masquer =
    pathname === "/auth" ||
    pathname?.startsWith("/admin") ||
    pathname?.startsWith("/connexion-admin") ||
    pathname?.startsWith("/profil") ||
    pathname?.startsWith("/catalogue") ||
    pathname?.startsWith("/negocier") ||
    pathname?.startsWith("/demande") ||
    pathname?.startsWith("/boutique") ||
    pathname?.startsWith("/devis") ||
    pathname?.startsWith("/paiement") ||
    pathname?.startsWith("/produit"); // <--- DISPARAÎT SUR LA PAGE PRODUIT

  if (!mounted || masquer) return null;

  return (
    <section className="fixed bottom-0 left-0 right-0 z-[9999] bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-400 shadow-[0_-4px_20px_rgba(0,0,0,0.15)] border-t border-amber-300">
      <div className="max-w-7xl mx-auto px-4 py-3">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-6">
          
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <div className="relative flex items-center justify-center h-11 w-11 sm:h-12 sm:w-12 rounded-full bg-white/90 backdrop-blur-sm shrink-0 shadow-sm">
              <svg viewBox="0 0 24 24" className="h-6 w-6 sm:h-7 sm:w-7 text-[#25D366] fill-current">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
              </svg>
            </div>
            <div className="flex-1 sm:flex-initial">
              <p className="text-amber-950 font-bold text-sm sm:text-base leading-tight">
                Une question ? Un devis ?
              </p>
              <p className="text-amber-900/80 text-xs font-medium">
                Réponse rapide garantie
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <a
              href={`tel:+237690874086`}
              className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-amber-900/10 border border-amber-900/20 text-amber-950 font-semibold text-sm active:scale-95 transition-transform"
            >
              <Phone className="h-4 w-4 animate-vibrate" />
              <span>Appeler</span>
            </a>
            
            <Link
              href={lienWhatsApp}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-[2] sm:flex-none group flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#25D366] text-white font-bold text-sm shadow-lg hover:-translate-y-0.5 transition-all active:scale-95"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
              </svg>
              <span>Nous écrire</span>
              <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}