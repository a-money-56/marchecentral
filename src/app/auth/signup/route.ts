import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

// On utilise la clé de service (admin) qui contourne TOUTES les restrictions RLS
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!, // Assurez-vous que cette variable est dans votre .env.local
  {
    auth: { autoRefreshToken: false, persistSession: false },
  }
);

export async function POST(req: Request) {
  try {
    const { email, password, telephone } = await req.json();

    if (!email || !password || !telephone) {
      return NextResponse.json({ error: "Tous les champs sont requis" }, { status: 400 });
    }

    // 1. Créer l'utilisateur dans l'authentification Supabase
    const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true, // Confirme l'email automatiquement pour éviter le flux de vérification
      user_metadata: { telephone },
    });

    if (authError) {
      if (authError.message.includes("already registered") || authError.message.includes("User already registered")) {
        return NextResponse.json({ error: "Cet email est déjà utilisé." }, { status: 409 });
      }
      return NextResponse.json({ error: authError.message }, { status: 500 });
    }

    // 2. Créer l'entrée dans la table 'utilisateurs' (aucun blocage RLS ici grâce à la clé admin)
    const { error: insertError } = await supabaseAdmin.from("utilisateurs").insert({
      id: authData.user.id,
      email: email,
      telephone: telephone,
      boutique_activee: false,
      verifie: false,
      derniere_connexion: new Date().toISOString(),
    });

    if (insertError) {
      console.error("Erreur insertion utilisateurs:", insertError);
      // Sécurité : si l'insertion échoue, on supprime l'utilisateur auth pour éviter les comptes orphelins
      await supabaseAdmin.auth.admin.deleteUser(authData.user.id);
      return NextResponse.json({ error: "Erreur lors de la création du profil en base de données." }, { status: 500 });
    }

    return NextResponse.json({ success: true, message: "Compte créé avec succès" });
  } catch (error) {
    console.error("Erreur critique signup:", error);
    return NextResponse.json({ error: "Erreur serveur interne" }, { status: 500 });
  }
}