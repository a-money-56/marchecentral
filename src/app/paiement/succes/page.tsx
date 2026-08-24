import Link from "next/link";

export default function PaiementEchecPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-muted p-4">
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-8 text-center shadow-lg">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-500/10">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-8 w-8 text-red-600"
          >
            <path d="M18 6 6 18" />
            <path d="m6 6 12 12" />
          </svg>
        </div>
        <h1 className="mt-4 text-xl font-bold">Paiement non abouti</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Le dépôt n'a pas été effectué. Aucun montant n'a été débité. Vous
          pouvez réessayer à tout moment avec le bouton 💳.
        </p>
        <Link
          href="/"
          className="mt-6 inline-block rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-700 px-6 py-2.5 text-sm font-semibold text-white shadow-md transition-all hover:brightness-110"
        >
          Retour à l'accueil
        </Link>
      </div>
    </main>
  );
}