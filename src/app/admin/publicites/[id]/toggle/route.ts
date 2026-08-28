import { NextResponse } from "next/server";
import { createSupabaseServer } from "@/lib/supabase/server";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = await createSupabaseServer();

  const { data: pub } = await supabase
    .from("publicites")
    .select("actif")
    .eq("id", id)
    .single();

  if (!pub) {
    return NextResponse.json({ error: "Publicité non trouvée" }, { status: 404 });
  }

  await supabase
    .from("publicites")
    .update({ actif: !pub.actif })
    .eq("id", id);

  return NextResponse.redirect(new URL("/admin/publicites", request.url));
}