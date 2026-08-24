import { NextResponse } from "next/server";
import { createSupabaseServer } from "@/lib/supabase/server";

export async function POST(req: Request) {
  const supabase = await createSupabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  }

  const formData = await req.formData();
  const file = formData.get("file") as File | null;

  if (!file) {
    return NextResponse.json({ error: "Aucun fichier" }, { status: 400 });
  }

  // Vérifier le type
  if (!file.type.startsWith("image/")) {
    return NextResponse.json(
      { error: "Le fichier doit être une image" },
      { status: 400 },
    );
  }

  // Vérifier la taille (max 5 Mo)
  if (file.size > 5 * 1024 * 1024) {
    return NextResponse.json(
      { error: "L'image ne doit pas dépasser 5 Mo" },
      { status: 400 },
    );
  }

  const ext = file.name.split(".").pop() || "jpg";
  const filename = `${user.id}/${Date.now()}.${ext}`;

  const { data, error } = await supabase.storage
    .from("boutiques-photos")
    .upload(filename, file, {
      cacheControl: "3600",
      upsert: false,
    });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const {
    data: { publicUrl },
  } = supabase.storage.from("boutiques-photos").getPublicUrl(data.path);

  return NextResponse.json({ url: publicUrl });
}