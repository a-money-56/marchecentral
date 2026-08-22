import Link from "next/link";
import { CATEGORIES } from "@/lib/categories";

export function PublicFooter() {
  return (
    <footer className="mt-12 border-t border-border bg-card">
      <div className="mx-auto max-w-7xl px-4 py-10">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Marque */}
          <div>
            <p className="text-lg font-black tracking-tight text-foreground">
              MARCHÉ <span className="text-primary">CENTRAL</span>
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              Le matériel professionnel au meilleur prix, partout au Cameroun.
              Électrique, BTP, plomberie, réseaux & télécom, prestataires et
              locations.
            </p>
          </div>

          {/* Catégories */}
          <div>
            <p className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              Catégories
            </p>
            <ul className="space-y-2">
              {CATEGORIES.slice(0, 5).map((cat) => (
                <li key={cat}>
                  <Link
                    href={`/recherche?categorie=${encodeURIComponent(cat)}`}
                    className="text-sm text-foreground transition-colors hover:text-primary"
                  >
                    {cat}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/recherche"
                  className="text-sm font-medium text-primary hover:underline"
                >
                  Tout voir →
                </Link>
              </li>
            </ul>
          </div>

          {/* Informations */}
          <div>
            <p className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              Informations
            </p>
            <ul className="space-y-2">
              <li>
                <Link href="/" className="text-sm text-foreground transition-colors hover:text-primary">
                  Comment ça marche
                </Link>
              </li>
              <li>
                <Link href="/boutique/nouvelle" className="text-sm text-foreground transition-colors hover:text-primary">
                  Devenir vendeur
                </Link>
              </li>
              <li>
                <Link href="/profil" className="text-sm text-foreground transition-colors hover:text-primary">
                  Mon compte
                </Link>
              </li>
              <li>
                <Link href="/catalogue" className="text-sm text-foreground transition-colors hover:text-primary">
                  Mon catalogue
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <p className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              Contact
            </p>
            <p className="text-sm text-foreground">De-Lect Sarl</p>
            <p className="text-sm text-muted-foreground">Douala, Cameroun</p>
            <p className="mt-2 text-sm text-muted-foreground">
              Une question ? Un doute sur une demande ? Notre équipe vous
              rappelle depuis votre espace compte.
            </p>
          </div>
        </div>

        <div className="mt-8 border-t border-border pt-6 text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} Marché Central — Un service De-Lect Sarl,
          Douala, Cameroun.
        </div>
      </div>
    </footer>
  );
}