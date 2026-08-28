import { NextResponse } from "next/server";
import { createSupabaseServer } from "@/lib/supabase/server";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = await createSupabaseServer();

  // Récupérer l'URL de l'image pour la supprimer du storage
  const { data: pub } = await supabase
    .from("publicites")
    .select("image_url")
    .eq("id", id)
    .single();

  if (pub?.image_url) {
    const fileName = pub.image_url.split("/").pop();
    if (fileName) {
      await supabase.storage.from("publicites").remove([fileName]);
    }
  }

  await supabase.from("publicites").delete().eq("id", id);

  return NextResponse.redirect(new URL("/admin/publicites", request.url));
}