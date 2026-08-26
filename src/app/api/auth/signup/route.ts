import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { autoRefreshToken: false, persistSession: false } }
);

export async function POST(req: Request) {
  try {
    const { email, password, telephone } = await req.json();

    if (!email || !password || !telephone) {
      return NextResponse.json({ error: "Tous les champs sont requis" }, { status: 400 });
    }

    // 1. VÉRIFICATION PRÉVENTIVE : Est-ce que cet email ou ce téléphone existe déjà ?
    const { data: existing } = await supabaseAdmin
      .from("utilisateurs")
      .select("id")
      .or(`email.eq.${email},telephone.eq.${telephone}`)
      .maybeSingle();

    if (existing) {
      return NextResponse.json(
        { error: "Cet email ou ce numéro de téléphone est déjà utilisé." },
        { status: 409 }
      );
    }

    // 2. CRÉATION DANS AUTH.USERS (Gestionnaire d'identité)
    const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true, // Confirme l'email automatiquement pour éviter le flux de vérification
      user_metadata: { telephone },
    });

    if (authError) {
      console.error("Erreur création auth.users:", authError);
      return NextResponse.json({ error: "Erreur lors de la création du compte." }, { status: 500 });
    }

    // 3. CRÉATION DANS UTILISATEURS (Données métier)
    const { error: insertError } = await supabaseAdmin.from("utilisateurs").insert({
      id: authData.user.id, // On utilise le même ID que auth.users
      email: email,
      telephone: telephone,
      boutique_activee: false,
      verifie: false,
      derniere_connexion: new Date().toISOString(),
    });

    if (insertError) {
      console.error("Erreur insertion utilisateurs:", insertError);
      // Sécurité : on supprime le compte auth si l'insertion métier échoue pour éviter les orphelins
      await supabaseAdmin.auth.admin.deleteUser(authData.user.id);
      return NextResponse.json({ error: "Erreur lors de la sauvegarde du profil." }, { status: 500 });
    }

    return NextResponse.json({ success: true, message: "Compte créé avec succès" });
  } catch (error) {
    console.error("Erreur critique signup:", error);
    return NextResponse.json({ error: "Erreur serveur interne" }, { status: 500 });
  }
}