import Link from "next/link";

type BoutiqueInfo = { nom_public: string | null; adresse: string | null };

type Annonce = {
  id: string;
  nom_produit: string;
  marque: string | null;
  photo_url: string | null;
  categorie: string;
  prix_vente: number;
  boutiques: BoutiqueInfo[] | BoutiqueInfo | null;
};

type Props = {
  annonce: Annonce;
  termeRecherche?: string | null;
};

export function AnnonceCard({ annonce, termeRecherche }: Props) {
  const hrefNegocier = termeRecherche
    ? `/negocier/${annonce.id}?q=${encodeURIComponent(termeRecherche)}`
    : `/negocier/${annonce.id}`;

  const boutique = Array.isArray(annonce.boutiques)
    ? annonce.boutiques[0]
    : annonce.boutiques;

  const nomBoutique = boutique?.nom_public ?? "Boutique partenaire";
  const adresseBoutique = boutique?.adresse ?? null;

  return (
    <div className="group flex flex-col overflow-hidden rounded-xl bg-card shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-lg">
      {/* Photo (format carré) */}
      <Link
        href={`/produit/${annonce.id}`}
        className="relative block aspect-square w-full overflow-hidden bg-muted"
      >
        {annonce.photo_url ? (
          <img
            src={`${annonce.photo_url}?width=800&format=webp&quality=80`}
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

      {/* Contenu — flex-1 pour prendre toute la hauteur disponible */}
      <div className="flex flex-1 flex-col gap-1 p-4 md:p-5">
        <Link
          href={`/produit/${annonce.id}`}
          className="line-clamp-2 min-h-[2.5rem] text-sm font-semibold leading-snug hover:text-primary md:text-base"
        >
          {annonce.nom_produit}
        </Link>
        {annonce.marque && (
          <p className="text-xs text-muted-foreground md:text-sm">{annonce.marque}</p>
        )}
        <p className="truncate text-xs font-medium text-foreground md:text-sm">
          {nomBoutique}
        </p>
        {adresseBoutique && (
          <p className="truncate text-[11px] text-muted-foreground md:text-xs">
            📍 {adresseBoutique}
          </p>
        )}
        
        {/* Prix — toujours à la même hauteur grâce à mt-auto */}
        <p className="mt-auto pt-2 text-base font-bold text-primary md:text-xl">
          {annonce.prix_vente.toLocaleString("fr-FR")} FCFA
        </p>
        
        {/* Bouton Négocier — toujours collé en bas */}
        <Link
          href={hrefNegocier}
          className="mt-2 rounded-lg bg-primary px-4 py-2.5 text-center text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
        >
          Négocier
        </Link>
      </div>
    </div>
  );
}