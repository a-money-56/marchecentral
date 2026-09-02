import Link from "next/link";
import { Search, ArrowRight, ShieldCheck } from "lucide-react";

export function HeroSection() {
  return (
    <section className="relative w-full overflow-hidden bg-gradient-to-br from-background via-muted/30 to-primary/5">
      {/* Motif de fond subtil (optionnel, pour l'aspect pro) */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]" />
      
      <div className="relative mx-auto max-w-7xl px-4 py-16 md:py-24">
        <div className="mx-auto max-w-3xl text-center">
          
          {/* Badge de confiance */}
          <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-sm font-semibold text-primary">
            <ShieldCheck className="h-4 w-4" />
            <span>Vérifié et garanti par De-Lect Sarl</span>
          </div>

          {/* Titre principal validé */}
          <h1 className="text-4xl font-black tracking-tight text-foreground sm:text-5xl md:text-6xl">
            Achetez tout, vendez partout <span className="text-primary">— en Afrique</span>
          </h1>
          
          {/* Sous-titre validé */}
          <p className="mt-6 text-lg text-muted-foreground md:text-xl leading-relaxed">
            Trouvez tout ce qu'il vous faut, vendez ici et à d'autres clients en Afrique. 
            Un espace sécurisé où De-Lect garantit chaque transaction.
          </p>

          {/* Barre de recherche proéminente (Style Alibaba/Amazon) */}
          <div className="mt-10 flex w-full max-w-2xl mx-auto flex-col gap-3 sm:flex-row sm:gap-0">
            <Link 
              href="/recherche"
              className="flex flex-1 items-center gap-3 rounded-l-xl rounded-r-xl sm:rounded-r-none bg-card px-5 py-4 text-left shadow-lg ring-1 ring-border transition-all hover:ring-primary/50"
            >
              <Search className="h-5 w-5 text-muted-foreground" />
              <span className="text-muted-foreground">Rechercher un produit, une catégorie...</span>
            </Link>
            <Link
              href="/recherche"
              className="flex items-center justify-center gap-2 rounded-r-xl bg-primary px-8 py-4 font-bold text-primary-foreground shadow-lg transition-all hover:bg-primary/90 sm:rounded-l-none"
            >
              Rechercher
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {/* Liens rapides sous la recherche */}
          <div className="mt-6 flex flex-wrap justify-center gap-2 text-sm text-muted-foreground">
            <span>Populaire :</span>
            <Link href="/recherche?categorie=Électricité" className="underline decoration-dotted underline-offset-4 hover:text-primary">Électricité</Link>
            <span>•</span>
            <Link href="/recherche?categorie=BTP" className="underline decoration-dotted underline-offset-4 hover:text-primary">BTP</Link>
            <span>•</span>
            <Link href="/recherche?categorie=Plomberie" className="underline decoration-dotted underline-offset-4 hover:text-primary">Plomberie</Link>
          </div>
        </div>
      </div>
    </section>
  );
}