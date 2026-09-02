import Link from "next/link";
import { CATEGORIES } from "@/lib/categories";
import { createSupabaseAdmin } from "@/lib/supabase/admin";
import { TrendingUp, Handshake, Megaphone } from "lucide-react";

const ENTREPRISES_PARTENAIRES = [
  "ElecPro SARL",
  "BTP Solutions",
  "Plomberie Express",
  "TechnoCom Networks",
  "Énergie Plus",
  "Construction Pro",
  "Réseaux & Câbles",
  "Matériel Électrique CM",
  "BâtiTech",
  "Connectivité Plus",
];

export async function PublicFooter() {
  const admin = createSupabaseAdmin();

  const { data: boutiques } = await admin
    .from("boutiques")
    .select("nom_public, utilisateurs(verifie)")
    .order("nom_public", { ascending: true });

  const boutiquesVerifiees = (boutiques ?? []).filter((b) => {
    const utilisateur = Array.isArray(b.utilisateurs)
      ? b.utilisateurs[0]
      : b.utilisateurs;
    return utilisateur?.verifie === true;
  });

  const nomsAffiches = [
    ...boutiquesVerifiees.map((b) => b.nom_public),
    ...ENTREPRISES_PARTENAIRES,
  ];

  return (
    <footer className="mt-12 border-t border-border bg-gradient-to-b from-card to-muted/20">
      {/* Marquee "Ils nous font confiance" */}
      <div className="border-b border-border/30 bg-muted/10 py-6">
        <div className="mx-auto max-w-7xl px-4">
          <p className="mb-4 text-center text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Ils nous font confiance
          </p>
          <div className="relative overflow-hidden">
            <div className="pointer-events-none absolute left-0 top-0 z-10 h-full w-16 bg-gradient-to-r from-card to-transparent" />
            <div className="pointer-events-none absolute right-0 top-0 z-10 h-full w-16 bg-gradient-to-l from-card to-transparent" />

            <div className="flex animate-marquee gap-8 whitespace-nowrap">
              {[...nomsAffiches, ...nomsAffiches].map((nom, i) => (
                <div
                  key={i}
                  className="flex items-center gap-2 rounded-lg bg-card/50 px-4 py-2 shadow-sm transition-all hover:bg-card hover:shadow-md"
                >
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                    {nom.charAt(0)}
                  </div>
                  <span className="text-sm font-medium text-foreground">
                    {nom}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Section "Notre mission" — avec icônes Lucide professionnelles */}
      <div className="border-b border-border/30 bg-gradient-to-r from-primary/5 via-card to-primary/5 py-10">
        <div className="mx-auto max-w-4xl px-4 text-center">
          <h3 className="text-2xl font-bold text-foreground md:text-3xl">
            Achetez tout, vendez partout — <span className="text-primary">en Afrique</span>
          </h3>
          <p className="mt-4 text-base text-muted-foreground md:text-lg leading-relaxed">
            Trouvez tout ce qu'il vous faut, vendez ici et à d'autres clients en Afrique.
          </p>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <div className="rounded-lg bg-card/50 p-4">
              <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 mx-auto">
                <TrendingUp className="h-5 w-5 text-primary" />
              </div>
              <p className="text-sm font-semibold text-foreground">100% Gratuit</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Zéro commission, zéro abonnement. Pour les acheteurs comme pour les vendeurs.
              </p>
            </div>
            <div className="rounded-lg bg-card/50 p-4">
              <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 mx-auto">
                <Handshake className="h-5 w-5 text-primary" />
              </div>
              <p className="text-sm font-semibold text-foreground">Apporteur d'affaires</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Nous vous mettons en relation avec des clients en Afrique et au-delà.
              </p>
            </div>
            <div className="rounded-lg bg-card/50 p-4">
              <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 mx-auto">
                <Megaphone className="h-5 w-5 text-primary" />
              </div>
              <p className="text-sm font-semibold text-foreground">Agence marketing</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Nous faisons la promotion de vos produits pour maximiser vos ventes.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 4 colonnes principales */}
      <div className="mx-auto max-w-7xl px-4 py-10">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Marque */}
          <div>
            <p className="text-lg font-black tracking-tight text-foreground">
              marche<span className="text-primary">central</span>
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              Le matériel professionnel au meilleur prix, partout au Cameroun.
              Électrique, BTP, plomberie, réseaux & télécom, prestataires et
              locations.
            </p>
            <div className="mt-4 flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-green-500/10">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-4 w-4 text-green-600"
                >
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  <path d="m9 12 2 2 4-4" />
                </svg>
              </div>
              <p className="text-xs font-medium text-muted-foreground">
                Vendeurs vérifiés
              </p>
            </div>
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
                    className="group flex items-center gap-2 text-sm text-foreground transition-colors hover:text-primary"
                  >
                    <span className="h-1 w-1 rounded-full bg-muted-foreground transition-all group-hover:h-2 group-hover:w-2 group-hover:bg-primary" />
                    {cat}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/recherche"
                  className="group flex items-center gap-2 text-sm font-medium text-primary hover:underline"
                >
                  Tout voir
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-3 w-3 transition-transform group-hover:translate-x-1"
                  >
                    <path d="M5 12h14" />
                    <path d="m12 5 7 7-7 7" />
                  </svg>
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
                <Link
                  href="/"
                  className="group flex items-center gap-2 text-sm text-foreground transition-colors hover:text-primary"
                >
                  <span className="h-1 w-1 rounded-full bg-muted-foreground transition-all group-hover:h-2 group-hover:w-2 group-hover:bg-primary" />
                  Comment ça marche
                </Link>
              </li>
              <li>
                <Link
                  href="/boutique/nouvelle"
                  className="group flex items-center gap-2 text-sm text-foreground transition-colors hover:text-primary"
                >
                  <span className="h-1 w-1 rounded-full bg-muted-foreground transition-all group-hover:h-2 group-hover:w-2 group-hover:bg-primary" />
                  Devenir vendeur
                </Link>
              </li>
              <li>
                <Link
                  href="/profil"
                  className="group flex items-center gap-2 text-sm text-foreground transition-colors hover:text-primary"
                >
                  <span className="h-1 w-1 rounded-full bg-muted-foreground transition-all group-hover:h-2 group-hover:w-2 group-hover:bg-primary" />
                  Mon compte
                </Link>
              </li>
              <li>
                <Link
                  href="/catalogue"
                  className="group flex items-center gap-2 text-sm text-foreground transition-colors hover:text-primary"
                >
                  <span className="h-1 w-1 rounded-full bg-muted-foreground transition-all group-hover:h-2 group-hover:w-2 group-hover:bg-primary" />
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
            <div className="space-y-3">
              <div className="flex items-start gap-2">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="mt-0.5 h-4 w-4 shrink-0 text-red-500"
                >
                  <path d="M20 10c0 7-8 13-8 13s-8-6-8-13a8 8 0 0 1 16 0z" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
                <div>
                  <p className="text-sm font-medium text-foreground">
                    De-Lect Sarl
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Douala, Cameroun
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <a
                  href="tel:+237656653038"
                  className="flex items-center gap-2 text-sm text-foreground transition-colors hover:text-primary"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-4 w-4 shrink-0 text-green-500"
                  >
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                  </svg>
                  656 65 30 38
                </a>
                <a
                  href="tel:+237676637658"
                  className="flex items-center gap-2 text-sm text-foreground transition-colors hover:text-primary"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-4 w-4 shrink-0 text-green-500"
                  >
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                  </svg>
                  676 63 76 58
                </a>
                <a
                  href="mailto:cpuwork02@gmail.com"
                  className="flex items-center gap-2 text-sm text-foreground transition-colors hover:text-primary"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-4 w-4 shrink-0 text-blue-500"
                  >
                    <rect width="20" height="16" x="2" y="4" rx="2" />
                    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                  </svg>
                  cpuwork02@gmail.com
                </a>
              </div>

              <p className="text-xs text-muted-foreground">
                Une question ? Un doute sur une demande ? Notre équipe vous
                rappelle depuis votre espace compte.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-8 border-t border-border pt-6">
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <p className="text-xs text-muted-foreground">
              © {new Date().getFullYear()} Marché Central — Un service De-Lect
              Sarl, Douala, Cameroun.
            </p>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1.5">
                <div className="h-2 w-2 animate-pulse rounded-full bg-green-500" />
                <span className="text-xs text-muted-foreground">
                  Plateforme active
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}