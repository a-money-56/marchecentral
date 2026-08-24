import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { createHmac } from "crypto";

const COOKIE_NAME = "marchecentral_admin_token";
const SECRET = process.env.SUPABASE_SERVICE_ROLE_KEY!;

function verifyToken(token: string | undefined): boolean {
  if (!token) return false;
  const parts = token.split(":");
  if (parts.length !== 3) return false;
  const [email, timestamp, signature] = parts;
  if (email !== process.env.ADMIN_EMAIL) return false;
  
  // Vérifier que le token n'a pas plus de 7 jours
  const age = Date.now() - parseInt(timestamp, 10);
  if (age > 7 * 24 * 60 * 60 * 1000) return false;
  
  const payload = `${email}:${timestamp}`;
  const expected = createHmac("sha256", SECRET).update(payload).digest("hex");
  return signature === expected;
}

export async function exigerAdmin() {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;

  if (!verifyToken(token)) {
    redirect("/connexion-admin");
  }

  return true;
}