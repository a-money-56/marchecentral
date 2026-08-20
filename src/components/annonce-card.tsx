import Link from "next/link";
import { Badge } from "@/components/ui/badge";

type AnnoncePublique = {
  id: string;
  nom_produit: string;
  marque: string | null;
  photo_url: string | null;
  categorie: string;
  prix_vente: number;
  boutiques: { nom_public: string }[] | { nom_public: string } | null;
};

type Props = { annonce: AnnoncePublique; termeRecherche?: string | null };

export function AnnonceCard({ annonce, termeRecherche }: Props) {
  const boutiqueObj = Array.isArray(annonce.boutiques)
    ? annonce.boutiques[0]
    : annonce.boutiques;

  const produitHref = `/produit/${annonce.id}`;
  const negocierHref = `/negocier/${annonce.id}${
    termeRecherche ? `?q=${encodeURIComponent(termeRecherche)}` : ""
  }`;

  return (
    <div className="flex flex-col rounded-lg border border-border bg-card p-3 shadow-sm">
      <Link href={produitHref} className="block">
        {annonce.photo_url ? (
          <img
            src={annonce.photo_url}
            alt={annonce.nom_produit}
            className="h-32 w-full rounded-md object-cover hover:opacity-95"
          />
        ) : (
          <div className="flex h-32 w-full items-center justify-center rounded-md bg-muted text-xs text-muted-foreground">
            Sans photo
          </div>
        )}
        <p className="mt-2 text-sm font-semibold leading-tight hover:text-primary">
          {annonce.nom_produit}
        </p>
        <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
          {boutiqueObj?.nom_public ?? "Vendeur"}
          <Badge variant="success" className="px-1.5 py-0 text-[10px]">
            Vérifié
          </Badge>
        </p>
      </Link>
      <div className="mt-2 flex items-center justify-between">
        <p className="text-sm font-bold">
          {annonce.prix_vente.toLocaleString("fr-FR")} FCFA
        </p>
        <Link
          href={negocierHref}
          className="rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90"
        >
          Négocier
        </Link>
      </div>
    </div>
  );
}