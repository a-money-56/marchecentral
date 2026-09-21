import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();

    // Récupération des identifiants depuis le .env.local
    const adminEmail = process.env.ADMIN_EMAIL;
    const adminPassword = process.env.ADMIN_PASSWORD;

    // Vérification directe des credentials (Conforme Phase 17 du Journal)
    if (email === adminEmail && password === adminPassword) {
      const cookieStore = await cookies();
      
      // Création d'un cookie sécurisé valable 7 jours
      cookieStore.set("admin_session", "authenticated", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production", // true en prod (HTTPS), false en local
        sameSite: "lax",
        maxAge: 60 * 60 * 24 * 7, // 7 jours en secondes
        path: "/",
      });

      console.log("✅ Connexion admin réussie pour :", email);
      return NextResponse.json({ success: true });
    }

    // Si les identifiants ne correspondent pas
    console.warn("⚠️ Échec connexion admin : identifiants .env non correspondants. Tentative avec email:", email);
    return NextResponse.json(
      { error: "Email ou mot de passe incorrect" },
      { status: 401 }
    );
  } catch (error) {
    console.error("❌ Erreur serveur lors de la connexion admin:", error);
    return NextResponse.json(
      { error: "Erreur interne du serveur" },
      { status: 500 }
    );
  }
}