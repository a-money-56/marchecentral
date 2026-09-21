import { redirect } from "next/navigation";
import { cookies } from "next/headers";

const COOKIE_NAME = "admin_session";

export async function exigerAdmin() {
  const cookieStore = await cookies();
  const session = cookieStore.get(COOKIE_NAME)?.value;

  // Vérifie si le cookie admin_session est bien présent et vaut "authenticated"
  if (session !== "authenticated") {
    redirect("/connexion-admin");
  }

  return true;
}