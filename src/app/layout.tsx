import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Inter } from "next/font/google";
import { PwaRegister } from "@/components/pwa-register";
import { BoutonPaiementFlottant } from "@/components/paiement/bouton-paiement-flottant";
import { CartProvider } from "@/context/cart-context";
import { LanguageProvider } from "@/context/language-context";
import { CartDrawer } from "@/components/cart-drawer";
import { WhatsappBanner } from "@/components/whatsapp-banner"; // <-- AJOUTÉ
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: "Marché Central — Le matériel professionnel au meilleur prix",
  description: "Marketplace B2B/B2C de matériel électrique, BTP, plomberie et télécom au Cameroun.",
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, statusBarStyle: "default", title: "Marché Central" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#059669",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr">
      <body className={`${inter.variable} font-sans antialiased`}>
        <LanguageProvider>
          <CartProvider>
            {children}
            <CartDrawer />
            <WhatsappBanner /> {/* <-- AJOUTÉ ICI, en dehors du CartProvider pour être au-dessus de tout */}
            <PwaRegister />
            <BoutonPaiementFlottant />
          </CartProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}