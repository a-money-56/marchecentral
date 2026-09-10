import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Inter } from "next/font/google";
import { PwaRegister } from "@/components/pwa-register";
import "./globals.css";
import { BoutonPaiementFlottant } from "@/components/paiement/bouton-paiement-flottant";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: "Marché Central — Le matériel professionnel au meilleur prix",
  description:
    "Marketplace B2B/B2C de matériel électrique, BTP, plomberie et télécom au Cameroun.",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Marché Central",
  },
};

export const viewport: Viewport = {
  themeColor: "#059669",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false, // Empêche le zoom pincé global sur mobile
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr">
<body className={`${inter.variable} font-sans antialiased`}>
  {children}
  <PwaRegister />
  <BoutonPaiementFlottant />
</body>
    </html>
  );
}