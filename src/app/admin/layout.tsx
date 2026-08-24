import Link from "next/link";
import type { ReactNode } from "react";
import { exigerAdmin } from "@/modules/back-office/guards";

export default async function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  await exigerAdmin();

  return (
    <div className="min-h-screen bg-muted">
      <header className="sticky top-0 z-10 border-b border-border bg-card">
        <div className="mx-auto flex max-w-5xl items-center gap-6 px-4 py-3">
          <Link
            href="/admin"
            className="text-lg font-extrabold tracking-tight"
          >
            <span className="text-foreground">marche</span>
            <span className="text-primary">central</span>
            {" "}
            <span className="text-sm font-medium text-muted-foreground">
              Back-office
            </span>
          </Link>
          <nav className="flex items-center gap-4 text-sm">
            <Link
              href="/admin/demandes"
              className="font-medium text-foreground hover:text-primary"
            >
              Demandes
            </Link>
<Link
  href="/admin/vendeurs"
  className="font-medium text-foreground hover:text-primary"
>
  Vendeurs
</Link>
<Link
  href="/admin/contacts"
  className="font-medium text-foreground hover:text-primary"
>
  Contacts
</Link>
<Link
  href="/admin/statistiques"
  className="font-medium text-foreground hover:text-primary"
>
  Statistiques
</Link>
          </nav>
          <Link
            href="/"
            className="ml-auto text-sm text-muted-foreground hover:text-foreground"
          >
            Voir le site →
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-6">{children}</main>
    </div>
  );
}