import Link from "next/link";
import type { ReactNode } from "react";
import { exigerAdmin } from "@/modules/back-office/guards";
import { AdminNav } from "@/components/admin-nav";

export default async function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  await exigerAdmin();

  return (
    <div className="admin-dark min-h-screen bg-muted">
      <header className="sticky top-0 z-10 border-b border-border bg-card shadow-sm">
        <div className="mx-auto max-w-5xl px-4">
          <div className="flex items-center justify-between py-3">
            <Link href="/admin" className="text-lg font-extrabold tracking-tight">
              <span className="text-foreground">marche</span>
              <span className="text-primary">central</span>
              <span className="ml-2 hidden text-sm font-medium text-muted-foreground sm:inline">
                Back-office
              </span>
            </Link>
            <Link
              href="/"
              className="text-sm text-muted-foreground hover:text-foreground"
            >
              Voir le site →
            </Link>
          </div>
          <AdminNav />
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-4 md:py-6">{children}</main>
    </div>
  );
}