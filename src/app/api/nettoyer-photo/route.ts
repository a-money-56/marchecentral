import { NextRequest, NextResponse } from "next/server";

/**
 * API route proxy pour le service de nettoyage photo.
 * Reçoit l'image du navigateur, appelle le service rembg sur le VPS,
 * renvoie l'image nettoyée.
 * 
 * La clé secrète reste côté serveur (jamais exposée au navigateur).
 */
export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json(
        { error: "Aucun fichier reçu" },
        { status: 400 }
      );
    }

    // Vérifier le type
    if (!file.type.startsWith("image/")) {
      return NextResponse.json(
        { error: "Fichier non-image" },
        { status: 400 }
      );
    }

    // Vérifier la taille (max 10 Mo)
    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json(
        { error: "Fichier trop volumineux (max 10 Mo)" },
        { status: 400 }
      );
    }

    // Préparer la requête vers le service rembg
    const rembgUrl = process.env.REMBG_SERVICE_URL;
    const rembgKey = process.env.REMBG_SERVICE_KEY;

    if (!rembgUrl || !rembgKey) {
      console.error("Variables REMBG_SERVICE_URL ou REMBG_SERVICE_KEY manquantes");
      return NextResponse.json(
        { error: "Service de nettoyage non configuré" },
        { status: 500 }
      );
    }

    // Appeler le service rembg
    const rembgFormData = new FormData();
    rembgFormData.append("file", file, file.name);

    const response = await fetch(`${rembgUrl}/clean-photo`, {
      method: "POST",
      headers: {
        "X-Service-Key": rembgKey,
      },
      body: rembgFormData,
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Erreur service rembg:", response.status, errorText);
      return NextResponse.json(
        { error: `Erreur service nettoyage: ${response.status}` },
        { status: 502 }
      );
    }

    // Récupérer l'image nettoyée (JPEG)
    const imageBuffer = await response.arrayBuffer();
    const contentType = response.headers.get("content-type") || "image/jpeg";

    return new NextResponse(imageBuffer, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "no-cache",
      },
    });
  } catch (error) {
    console.error("Erreur API nettoyer-photo:", error);
    return NextResponse.json(
      { error: "Erreur interne serveur" },
      { status: 500 }
    );
  }
}