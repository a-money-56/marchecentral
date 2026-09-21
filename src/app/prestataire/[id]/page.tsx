import { notFound } from "next/navigation";
import { PublicHeader } from "@/components/public-header";
import { PublicFooter } from "@/components/public-footer";
import { FichePrestataire } from "@/components/fiche-prestataire";
import { createSupabaseServer } from "@/lib/supabase/server";

type Props = { params: Promise<{ id: string }> };

export default async function PrestatairePublicPage({ params }: Props) {
  const { id } = await params;
  const supabase = await createSupabaseServer();

  const { data: annonce } = await supabase
    .from("annonces")
    .select("*, boutiques(nom_public, photo_1_url, photo_2_url), utilisateurs(telephone)")
    .eq("id", id)
    .eq("categorie", "Services")
    .single();

  if (!annonce) notFound();

  let details: any = {};
  try {
    details = JSON.parse(annonce.description || "{}");
  } catch (e) {
    details = {};
  }

  const prestataireData = {
    id: annonce.id,
    nom: details.nom_prestataire || annonce.boutiques?.nom_public || "Prestataire",
    specialite: details.specialite || annonce.nom_produit,
    sous_titre: details.specialite || "Prestataire de service vérifié",
    photo_profil: annonce.boutiques?.photo_1_url || "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&q=80",
    photo_couverture: annonce.boutiques?.photo_2_url || annonce.photos?.[0] || "https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=1600&q=80",
    photos_realisations: (details.photos_realisations || []).map((p: string) => ({ photo: p, titre: "Réalisation" })),
    description: details.description_texte || "Aucune description fournie.",
    annees_experience: details.annees_experience || 0,
    zone_intervention: details.zone_intervention || "Non spécifiée",
    disponibilite: "Disponible" as const,
    tarif_base: details.tarif_base || "Sur devis",
    nombre_realisations: details.photos_realisations?.length || 0,
    nombre_clients: 0,
    competences: details.competences || [],
    certifications: details.certifications || [],
    points_forts: details.points_forts || [],
    horaires: "Lun - Sam : 8h00 - 18h00",
    telephone: annonce.utilisateurs?.telephone || "690874086",
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <PublicHeader />
      <main className="flex-1">
        <FichePrestataire themeCouleur="bleu" prestataire={prestataireData} />
      </main>
      <PublicFooter />
    </div>
  );
}