import { createClient } from "@supabase/supabase-js";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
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
  const cookieStore = await cookies();

  try {
    const { idToken, phone } = await req.json();

    if (!idToken || !phone) {
      return NextResponse.json(
        { error: "Token et téléphone requis" },
        { status: 400 }
      );
    }

    // 1. Vérifier le token Firebase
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

    // 2. Chercher si l'utilisateur existe dans notre table utilisateurs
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
      userId = existingUser.id;
      console.log("[verify-firebase] Utilisateur existant:", userId);
    } else {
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

    // 3. Mettre à jour la dernière connexion
    await supabaseAdmin
      .from("utilisateurs")
      .update({ derniere_connexion: new Date().toISOString() })
      .eq("id", userId);

    // 4. === CRÉER LA SESSION SUPABASE AUTH ===
    // Mot de passe déterministe (jamais utilisé réellement par l'utilisateur)
    const password = `firebase_${userId}_${phone.slice(-4)}`;

    // Créer la réponse AVANT pour pouvoir y attacher les cookies
    const response = NextResponse.json({ userId });

    // Client SSR capable d'écrire les cookies de session
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            return cookieStore.getAll();
          },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value, options }) => {
              cookieStore.set(name, value, options);
              response.cookies.set(name, value, options);
            });
          },
        },
      }
    );

    // Essayer de se connecter d'abord (utilisateur auth.users peut déjà exister)
    let { error: signInError } = await supabase.auth.signInWithPassword({
      phone,
      password,
    });

    if (signInError) {
      // L'utilisateur n'existe pas dans auth.users → le créer via admin
      console.log("[verify-firebase] signIn échoué, création auth.users:", signInError.message);

      const { error: createError } = await supabaseAdmin.auth.admin.createUser({
        phone,
        password,
        phone_confirm: true,
      });

      if (createError) {
        // Peut-être déjà existant d'une session précédente, on continue
        console.log("[verify-firebase] createUser (info):", createError.message);
      }

      // Re-essayer signIn
      const retry = await supabase.auth.signInWithPassword({ phone, password });
      signInError = retry.error;
    }

    if (signInError) {
      console.error("[verify-firebase] Impossible de créer session:", signInError);
      // On renvoie quand même le userId — l'utilisateur est créé dans utilisateurs
      // mais sans session Supabase, la redirection échouera
      return response;
    }

    console.log("[verify-firebase] Session Supabase Auth créée avec succès");
    return response;
  } catch (error) {
    console.error("[verify-firebase] Erreur inattendue:", error);
    return NextResponse.json(
      { error: "Erreur serveur" },
      { status: 500 }
    );
  }
}