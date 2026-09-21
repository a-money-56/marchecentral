import { PublicHeader } from "@/components/public-header";
import { PublicFooter } from "@/components/public-footer";
import { DevisForm } from "./devis-form";
import { FileText, MessageCircle, Zap, HardHat, Wrench } from "lucide-react";

// Demandes de devis fréquentes adaptées à Marché Central
const DEMANDES_FREQUENTES = [
  {
    titre: "Matériel électrique",
    description: "Disjoncteurs, câbles, tableaux...",
    image: "https://images.unsplash.com/photo-1621905252507-b35492cc74b4?auto=format&fit=crop&q=80&w=400",
    slug: "Matériel électrique",
  },
  {
    titre: "Outillage BTP",
    description: "Perceuses, échafaudages, bétonnières...",
    image: "https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&q=80&w=400",
    slug: "Outillage BTP",
  },
  {
    titre: "Location de matériel",
    description: "Groupes électrogènes, nacelles...",
    image: "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&q=80&w=400",
    slug: "Location matériel",
  },
];

export default function DevisPage() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <PublicHeader />

      <main className="flex-1">
        {/* HERO : Fond bleu profond avec image trempée */}
        <section className="relative overflow-hidden bg-gradient-to-br from-indigo-950 via-blue-900 to-indigo-950 py-14 sm:py-20">
          {/* Image de fond trempée (overlay) */}
          <div
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                "url('https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&q=80&w=1600')",
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          />
          {/* Dégradé pour assombrir l'image */}
          <div className="absolute inset-0 bg-gradient-to-b from-indigo-950/60 via-blue-900/70 to-indigo-950/90" />

          <div className="relative mx-auto max-w-5xl px-4 text-center">
            {/* Badge RFQ */}
            <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 backdrop-blur-sm border border-white/20">
              <FileText className="h-4 w-4 text-amber-400" />
              <span className="text-sm font-semibold text-white">Devis personnalisé</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-4 leading-tight">
              Obtenez des devis pour votre
              <br className="hidden sm:block" />
              <span className="text-amber-400"> demande personnalisée</span>
            </h1>
            <p className="text-base sm:text-lg text-blue-100 max-w-2xl mx-auto leading-relaxed">
              Trouvez rapidement les meilleurs prix et les fournisseurs adaptés à vos besoins.
              Décrivez votre besoin, nous nous occupons du reste.
            </p>
          </div>
        </section>

        {/* DEMANDES FRÉQUENTES */}
        <section className="relative -mt-8 mx-auto max-w-5xl px-4 z-10">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">Demandes de devis fréquentes</h2>
            <a href="/recherche" className="text-sm font-medium text-primary hover:underline">
              En savoir plus →
            </a>
          </div>

          <div className="grid grid-cols-3 gap-3 sm:gap-4">
            {DEMANDES_FREQUENTES.map((item) => (
              <a
                key={item.slug}
                href={`/devis?q=${encodeURIComponent(item.slug)}`}
                className="group relative overflow-hidden rounded-xl bg-white border border-slate-200 shadow-sm hover:shadow-md transition-all"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100">
                  <img
                    src={item.image}
                    alt={item.titre}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />
                </div>
                <div className="absolute bottom-0 left-0 right-0 p-3">
                  <h3 className="font-bold text-white text-xs sm:text-sm drop-shadow-md line-clamp-1">
                    {item.titre}
                  </h3>
                  <p className="text-[10px] sm:text-xs text-white/80 line-clamp-1">
                    {item.description}
                  </p>
                </div>
              </a>
            ))}
          </div>
        </section>

        {/* FORMULAIRE */}
        <section className="mx-auto max-w-3xl px-4 py-12 sm:py-16">
          <DevisForm />
        </section>

        {/* TÉMOIGNAGE / CITATION */}
        <section className="bg-slate-100 border-t border-slate-200 py-10">
          <div className="max-w-3xl mx-auto px-4 text-center">
            <p className="text-lg sm:text-xl italic text-slate-700 leading-relaxed">
              « Il est très pratique de discuter avec l'équipe Marché Central pour obtenir
              un devis rapide. En quelques heures, j'ai reçu plusieurs propositions adaptées
              à mon chantier. »
            </p>
            <p className="mt-4 text-sm font-semibold text-slate-900">— Client satisfait, Douala</p>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}