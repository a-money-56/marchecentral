"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_ITEMS = [
  { href: "/admin/demandes", label: "Demandes" },
  { href: "/admin/vendeurs", label: "Vendeurs" },
  { href: "/admin/contacts", label: "Contacts" },
  { href: "/admin/statistiques", label: "Statistiques" },
  { href: "/admin/publicites", label: "Publicités" }, // <-- NOUVEAU LIEN AJOUTÉ
];

export function AdminNav() {
  const pathname = usePathname();

  return (
    <nav className="no-scrollbar -mx-4 flex items-center gap-1 overflow-x-auto px-4 pb-2 md:mx-0 md:gap-2 md:px-0 md:pb-3">
      {NAV_ITEMS.map((item) => {
        const active =
          pathname === item.href || pathname.startsWith(item.href + "/");
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`shrink-0 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
              active
                ? "bg-primary text-primary-foreground"
                : "text-foreground hover:bg-accent hover:text-primary"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}