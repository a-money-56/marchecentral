import type { ReactNode } from "react";
import { PublicHeader } from "@/components/public-header";
import { PublicFooter } from "@/components/public-footer";

export default function ModifierAnnonceLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-muted">
      <PublicHeader />
      <div className="mx-auto w-full max-w-3xl flex-1 px-4 py-8">
        {children}
      </div>
      <PublicFooter />
    </div>
  );
}