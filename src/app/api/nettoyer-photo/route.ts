import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const bgType = (formData.get("bg_type") as string) || "color";
    const bgColor = (formData.get("bg_color") as string) || "#F3F4F6";

    if (!file) {
      return NextResponse.json({ error: "Aucun fichier reçu" }, { status: 400 });
    }

    if (!file.type.startsWith("image/")) {
      return NextResponse.json({ error: "Fichier non-image" }, { status: 400 });
    }

    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json({ error: "Fichier trop volumineux (max 10 Mo)" }, { status: 400 });
    }

    // DEBUG: On force l'URL en local pour contourner Nginx et les bugs de variables d'environnement
    const rembgUrl = "http://127.0.0.1:8001";
    const rembgKey = process.env.REMBG_SERVICE_KEY || "831a8f14be93af54b83dbaa183ae92f0e63ce09e74c5092f903bd14debc7a807";
    
    console.log("DEBUG: Appel du service rembg sur:", rembgUrl);

    const rembgFormData = new FormData();
    rembgFormData.append("file", file, file.name);
    rembgFormData.append("bg_type", bgType);
    rembgFormData.append("bg_color", bgColor);

    const response = await fetch(`${rembgUrl}/clean-photo`, {
      method: "POST",
      headers: { "X-Service-Key": rembgKey },
      body: rembgFormData,
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Erreur service rembg:", response.status, errorText);
      return NextResponse.json({ error: `Erreur service: ${response.status} - ${errorText}` }, { status: 502 });
    }

    const imageBuffer = await response.arrayBuffer();
    const contentType = response.headers.get("content-type") || "image/jpeg";

    return new NextResponse(imageBuffer, {
      status: 200,
      headers: { "Content-Type": contentType, "Cache-Control": "no-cache" },
    });
  } catch (error) {
    console.error("Erreur API nettoyer-photo:", error);
    return NextResponse.json({ error: "Erreur interne serveur" }, { status: 500 });
  }
}