import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { adminAuth } from "@/lib/firebase-admin";

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  }
);

export async function POST(req: Request) {
  try {
    const { idToken, phone } = await req.json();

    if (!idToken || !phone) {
      return NextResponse.json(
        { error: "Token et téléphone requis" },
        { status: 400 }
      );
    }

    // Vérifier le token Firebase
    let decodedToken;
    try {
      decodedToken = await adminAuth.verifyIdToken(idToken);
    } catch (error) {
      console.error("[verify-firebase] Token invalide:", error);
      return NextResponse.json(
        { error: "Token Firebase invalide" },
        { status: 401 }
      );
    }

    const firebasePhone = decodedToken.phone_number;
    if (firebasePhone !== phone) {
      console.error("[verify-firebase] Mismatch téléphone:", {
        firebase: firebasePhone,
        demande: phone,
      });
      return NextResponse.json(
        { error: "Numéro de téléphone ne correspond pas" },
        { status: 403 }
      );
    }

    // Chercher si l'utilisateur existe dans notre table utilisateurs
    const { data: existingUser, error: searchError } = await supabaseAdmin
      .from("utilisateurs")
      .select("id")
      .eq("telephone", phone)
      .maybeSingle();

    if (searchError) {
      console.error("[verify-firebase] Erreur recherche:", searchError);
      return NextResponse.json(
        { error: "Erreur de recherche" },
        { status: 500 }
      );
    }

    let userId: string;

    if (existingUser) {
      // Utilisateur existe → utiliser son ID
      userId = existingUser.id;
      console.log("[verify-firebase] Utilisateur existant:", userId);
    } else {
      // Nouvel utilisateur → créer directement dans utilisateurs avec UUID auto-généré
      const { data: newUser, error: insertError } = await supabaseAdmin
        .from("utilisateurs")
        .insert({
          telephone: phone,
          boutique_activee: false,
          verifie: false,
          derniere_connexion: new Date().toISOString(),
        })
        .select("id")
        .single();

      if (insertError || !newUser) {
        console.error("[verify-firebase] Erreur insertion:", insertError);
        return NextResponse.json(
          { error: "Erreur de création de compte" },
          { status: 500 }
        );
      }

      userId = newUser.id;
      console.log("[verify-firebase] Nouvel utilisateur créé:", userId);
    }

    // Mettre à jour la dernière connexion
    await supabaseAdmin
      .from("utilisateurs")
      .update({ derniere_connexion: new Date().toISOString() })
      .eq("id", userId);

    return NextResponse.json({ userId });
  } catch (error) {
    console.error("[verify-firebase] Erreur inattendue:", error);
    return NextResponse.json(
      { error: "Erreur serveur" },
      { status: 500 }
    );
  }
}