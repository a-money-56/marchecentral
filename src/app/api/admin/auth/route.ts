import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createHmac } from "crypto";

const COOKIE_NAME = "marchecentral_admin_token";
const SECRET = process.env.SUPABASE_SERVICE_ROLE_KEY!;

function signToken(email: string): string {
  const payload = `${email}:${Date.now()}`;
  const signature = createHmac("sha256", SECRET).update(payload).digest("hex");
  return `${payload}:${signature}`;
}

export async function POST(req: Request) {
  const ADMIN_EMAIL = process.env.ADMIN_EMAIL;
  const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;

  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
    return NextResponse.json(
      { error: "Configuration admin manquante" },
      { status: 500 },
    );
  }

  const { email, password } = await req.json();

  // Vérifier les credentials admin (comparaison simple, pas de Supabase Auth)
  if (email !== ADMIN_EMAIL || password !== ADMIN_PASSWORD) {
    return NextResponse.json(
      { error: "Email ou mot de passe incorrect" },
      { status: 401 },
    );
  }

  // Créer le token signé
  const token = signToken(email);
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 7, // 7 jours
    path: "/",
  });

  return NextResponse.json({ success: true });
}