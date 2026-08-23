import Link from "next/link";
import { PublicHeader } from "@/components/public-header";
import { PublicFooter } from "@/components/public-footer";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-muted">
      <PublicHeader />
      <main className="flex flex-1 items-center justify-center px-4 py-16">
        <div className="text-center">
          <p className="text-6xl font-black text-primary">404</p>
          <h1 className="mt-4 text-2xl font-bold">Page introuvable</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Cette boutique n'existe pas ou n'est pas encore vérifiée.
          </p>
          <Link
            href="/"
            className="mt-6 inline-block rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-md hover:bg-primary/90"
          >
            Retour à l'accueil
          </Link>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}