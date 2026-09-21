import Link from "next/link";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { PublicHeader } from "@/components/public-header";
import { AnnonceCard } from "@/components/annonce-card";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { createSupabaseServer } from "@/lib/supabase/server";
import { GaleriePhotos } from "@/components/galerie-photos";
import { getCategoryName } from "@/lib/categories";
import { translations } from "@/lib/translations";
import { ProductActions } from "@/components/product-actions"; // <-- IMPORT CRUCIAL
import { MapPin, Truck, ShieldCheck, RefreshCcw, Star, Zap } from "lucide-react";

type Props = { params: Promise<{ id: string }> };

export default async function ProduitPage({ params }: Props) {
  const { id } = await params;
  const supabase = await createSupabaseServer();

  const cookieStore = await cookies();
  const lang = (cookieStore.get("marchecentral_lang")?.value as 'fr' | 'en') || 'fr';
  const t = translations[lang];

  const { data: annonce } = await supabase
    .from("annonces")
    .select("id, nom_produit, marque, description, photo_url, photos, categorie, prix_vente, boutique_id, boutiques(nom_public, adresse)")
    .eq("id", id)
    .eq("disponible", true)
    .single();

  if (!annonce) redirect("/");

  const boutique = Array.isArray(annonce.boutiques) ? annonce.boutiques[0] : annonce.boutiques;
  const photos: string[] = Array.isArray(annonce.photos) && annonce.photos.length > 0
    ? (annonce.photos as string[])
    : annonce.photo_url ? [annonce.photo_url] : [];

  const catName = getCategoryName(annonce.categorie, lang);
  const boutiqueNom = boutique?.nom_public ?? "Boutique partenaire";

  // Produits similaires
  const { data: similaires } = await supabase
    .from("annonces")
    .select("id, nom_produit, marque, photo_url, categorie, prix_vente, boutiques(nom_public, adresse)")
    .eq("disponible", true)
    .eq("categorie", annonce.categorie)
    .neq("id", id)
    .order("created_at", { ascending: false })
    .limit(6);

  // Autres produits de la même boutique
  const { data: memeBoutique } = await supabase
    .from("annonces")
    .select("id, nom_produit, marque, photo_url, categorie, prix_vente, boutiques(nom_public, adresse)")
    .eq("disponible", true)
    .eq("boutique_id", annonce.boutique_id)
    .neq("id", id)
    .order("created_at", { ascending: false })
    .limit(4);

  return (
    <div className="min-h-screen bg-slate-50 pb-24 md:pb-12"> {/* pb-24 garantit l'espace pour la barre mobile */}
      <PublicHeader />
      
      <main className="mx-auto max-w-7xl px-4 py-6">
        {/* Breadcrumb */}
        <div className="mb-6 flex items-center gap-2 text-sm text-slate-500">
          <Link href="/" className="hover:text-primary transition-colors">{lang === 'fr' ? "Accueil" : "Home"}</Link>
          <span>›</span>
          <Link href={`/recherche?q=${encodeURIComponent(annonce.categorie)}`} className="hover:text-primary transition-colors">
            {catName}
          </Link>
          <span>›</span>
          <span className="truncate font-medium text-slate-900">{annonce.nom_produit}</span>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          
          {/* COLONNE GAUCHE : Galerie et Caractéristiques */}
          <div className="lg:col-span-7 space-y-6">
            <GaleriePhotos photos={photos} nomProduit={annonce.nom_produit} />

            <Card className="border-slate-200">
              <CardContent className="p-6">
                <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                  <Zap className="h-5 w-5 text-primary" />
                  {lang === 'fr' ? "Caractéristiques du produit" : "Product Specifications"}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-3 gap-x-8 text-sm">
                  <div className="flex justify-between border-b border-slate-100 pb-2">
                    <span className="text-slate-500">{lang === 'fr' ? "Catégorie" : "Category"}</span>
                    <span className="font-medium text-slate-900">{catName}</span>
                  </div>
                  {annonce.marque && (
                    <div className="flex justify-between border-b border-slate-100 pb-2">
                      <span className="text-slate-500">{lang === 'fr' ? "Marque" : "Brand"}</span>
                      <span className="font-medium text-slate-900">{annonce.marque}</span>
                    </div>
                  )}
                  <div className="flex justify-between border-b border-slate-100 pb-2">
                    <span className="text-slate-500">{lang === 'fr' ? "État" : "Condition"}</span>
                    <span className="font-medium text-slate-900">{lang === 'fr' ? "Neuf" : "New"}</span>
                  </div>
                </div>
                {annonce.description && (
                  <div className="mt-4 pt-4 border-t border-slate-100">
                    <h4 className="font-semibold text-slate-900 mb-2">{lang === 'fr' ? "Description" : "Description"}</h4>
                    <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">{annonce.description}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* COLONNE DROITE : Infos, Prix, Actions, Livraison */}
          <div className="lg:col-span-5 space-y-5">
            
            {/* En-tête Produit */}
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 leading-tight">{annonce.nom_produit}</h1>
              <div className="flex items-center gap-2 mt-3">
                <div className="flex text-amber-400">
                  {[...Array(5)].map((_, i) => <Star key={i} className="h-4 w-4 fill-current" />)}
                </div>
                <span className="text-sm text-slate-500 font-medium">(0 {lang === 'fr' ? "avis" : "reviews"})</span>
              </div>
              <p className="text-3xl sm:text-4xl font-extrabold text-primary mt-4">
                {annonce.prix_vente.toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-US')} 
                <span className="text-lg font-medium text-slate-500 ml-1">FCFA</span>
              </p>
            </div>

            {/* COMPOSANT INTERACTIF : Quantité + Boutons */}
            <Card className="border-slate-200">
              <CardContent className="p-4">
                <ProductActions 
                  annonce={{
                    id: annonce.id,
                    nom_produit: annonce.nom_produit,
                    prix_vente: annonce.prix_vente,
                    photo_url: annonce.photo_url,
                    boutique_nom: boutiqueNom
                  }}
                  negociateHref={`/negocier/${annonce.id}`}
                />
              </CardContent>
            </Card>

            {/* Vendeur */}
            <Card className="border-slate-200 bg-slate-50/50">
              <CardContent className="p-4">
                <p className="text-xs font-semibold text-slate-500 uppercase mb-2">{t.product.seller}</p>
                <div className="flex items-start gap-3">
                  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-lg shrink-0">
                    {boutiqueNom.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900">{boutiqueNom}</p>
                    {boutique?.adresse && (
                      <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                        <MapPin className="h-3 w-3" /> {boutique.adresse}
                      </p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* LIVRAISON */}
            <Card className="border-slate-200 overflow-hidden">
              <CardContent className="p-0">
                <div className="bg-slate-50 px-4 py-3 border-b border-slate-200 flex items-center gap-2">
                  <Truck className="h-4 w-4 text-primary" />
                  <span className="font-semibold text-sm text-slate-900">{lang === 'fr' ? "Options de livraison" : "Delivery Options"}</span>
                </div>
                <div className="p-4 space-y-4">
                  <div className="flex items-center gap-2 text-sm">
                    <MapPin className="h-4 w-4 text-slate-400" />
                    <span className="text-slate-600">{lang === 'fr' ? "Livraison à :" : "Delivery to:"} <span className="font-bold text-slate-900">Cameroun (CM)</span></span>
                  </div>

                  <div className="h-32 w-full rounded-lg bg-slate-200 relative overflow-hidden border border-slate-300">
                    <div className="absolute inset-0 opacity-30 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:8px_8px]" />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <MapPin className="h-8 w-8 text-red-500 drop-shadow-md animate-bounce" />
                    </div>
                    <div className="absolute bottom-2 left-2 bg-white/90 backdrop-blur px-2 py-1 rounded text-[10px] font-semibold shadow-sm">
                      Zone de livraison
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between p-2 rounded-md bg-emerald-50/50 border border-emerald-100">
                      <div className="flex items-center gap-2 text-sm text-slate-700">
                        <span className="text-lg">🚲</span> <span>Tricycle</span>
                      </div>
                      <Badge variant="success" className="text-[10px] font-bold bg-emerald-100 text-emerald-700 hover:bg-emerald-100">Gratuit</Badge>
                    </div>
                    <div className="flex items-center justify-between p-2 rounded-md bg-emerald-50/50 border border-emerald-100">
                      <div className="flex items-center gap-2 text-sm text-slate-700">
                        <span className="text-lg">🚕</span> <span>Taxi</span>
                      </div>
                      <Badge variant="success" className="text-[10px] font-bold bg-emerald-100 text-emerald-700 hover:bg-emerald-100">Gratuit</Badge>
                    </div>
                    <div className="flex items-center justify-between p-2 rounded-md bg-emerald-50/50 border border-emerald-100">
                      <div className="flex items-center gap-2 text-sm text-slate-700">
                        <span className="text-lg">🏍️</span> <span>Moto</span>
                      </div>
                      <Badge variant="success" className="text-[10px] font-bold bg-emerald-100 text-emerald-700 hover:bg-emerald-100">Gratuit</Badge>
                    </div>
                  </div>

                  <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 flex gap-3">
                    <span className="text-amber-600 text-lg shrink-0">⚠️</span>
                    <p className="text-[11px] sm:text-xs text-amber-800 leading-snug font-medium">
                      {lang === 'fr' 
                        ? "Gratuit pour les quantités standards. Un supplément sera appliqué pour les grosses quantités dépassant nos moyens de transport."
                        : "Free for standard quantities. A surcharge will apply for large quantities exceeding our transport capacity."}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Protections */}
            <div className="grid grid-cols-2 gap-3">
              <div className="flex items-center gap-2 p-3 rounded-lg border border-slate-200 bg-white">
                <ShieldCheck className="h-5 w-5 text-emerald-600 shrink-0" />
                <span className="text-xs font-semibold text-slate-700">{lang === 'fr' ? "Paiement sécurisé" : "Secure Payment"}</span>
              </div>
              <div className="flex items-center gap-2 p-3 rounded-lg border border-slate-200 bg-white">
                <RefreshCcw className="h-5 w-5 text-blue-600 shrink-0" />
                <span className="text-xs font-semibold text-slate-700">{lang === 'fr' ? "Remboursement" : "Refund Policy"}</span>
              </div>
            </div>
          </div>
        </div>

        {/* SECTIONS INFÉRIEURES */}
        {memeBoutique && memeBoutique.length > 0 && (
          <section className="mt-12 pt-8 border-t border-slate-200">
            <h2 className="mb-6 text-xl font-bold text-slate-900">{lang === 'fr' ? "Dans la même boutique" : "In the same store"}</h2>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              {memeBoutique.map((a) => <AnnonceCard key={a.id} annonce={a as any} />)}
            </div>
          </section>
        )}

        {similaires && similaires.length > 0 && (
          <section className="mt-12 pt-8 border-t border-slate-200">
            <h2 className="mb-6 text-xl font-bold text-slate-900">
              {lang === 'fr' ? "Autres vendeurs dans la même catégorie" : "Other sellers in the same category"}
            </h2>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
              {similaires.map((a) => <AnnonceCard key={a.id} annonce={a as any} />)}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}