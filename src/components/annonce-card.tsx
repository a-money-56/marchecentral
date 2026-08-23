import Link from "next/link";

type Annonce = {
  id: string;
  nom_produit: string;
  marque: string | null;
  photo_url: string | null;
  categorie: string;
  prix_vente: number;
  boutiques: { nom_public: string | null }[] | null;
};

type Props = {
  annonce: Annonce;
  termeRecherche?: string | null;
};

export function AnnonceCard({ annonce, termeRecherche }: Props) {
  const hrefNegocier = termeRecherche
    ? `/negocier/${annonce.id}?q=${encodeURIComponent(termeRecherche)}`
    : `/negocier/${annonce.id}`;

  const nomBoutique = annonce.boutiques?.[0]?.nom_public ?? "Boutique partenaire";

  return (
    <div className="group flex flex-col overflow-hidden rounded-xl bg-card shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-lg">
      {/* Photo (plus grande, format carré) */}
      <Link
        href={`/produit/${annonce.id}`}
        className="relative block aspect-square w-full overflow-hidden bg-muted"
      >
        {annonce.photo_url ? (
          <img
            src={annonce.photo_url}
            alt={annonce.nom_produit}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center p-4 text-center text-sm text-muted-foreground">
            {annonce.nom_produit}
          </div>
        )}
        <span className="absolute left-3 top-3 rounded-full bg-primary/90 px-3 py-1 text-xs font-semibold text-primary-foreground shadow-sm">
          {annonce.categorie}
        </span>
      </Link>

      {/* Contenu */}
      <div className="flex flex-1 flex-col gap-1 p-4 md:p-5">
        <Link
          href={`/produit/${annonce.id}`}
          className="line-clamp-2 text-sm font-semibold leading-snug hover:text-primary md:text-base"
        >
          {annonce.nom_produit}
        </Link>
        {annonce.marque && (
          <p className="text-xs text-muted-foreground md:text-sm">{annonce.marque}</p>
        )}
        <p className="truncate text-xs text-muted-foreground md:text-sm">
          {nomBoutique}
        </p>
        <p className="mt-2 text-base font-bold text-primary md:text-xl">
          {annonce.prix_vente.toLocaleString("fr-FR")} FCFA
        </p>
        <Link
          href={hrefNegocier}
          className="mt-3 rounded-lg bg-primary px-4 py-2.5 text-center text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
        >
          Négocier
        </Link>
      </div>
    </div>
  );
}