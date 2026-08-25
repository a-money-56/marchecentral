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
    const password = `firebase_${userId}_${phone.slice(-4)}`;

    const response = NextResponse.json({ userId });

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

    // Chercher si l'utilisateur existe dans auth.users
    let authUserId: string | null = null;
    
    try {
      const { data: listData } = await supabaseAdmin.auth.admin.listUsers();
      const existingAuthUser = listData?.users?.find((u) => u.phone === phone);
      if (existingAuthUser) {
        authUserId = existingAuthUser.id;
        console.log("[verify-firebase] Utilisateur auth.users trouvé:", authUserId);
      }
    } catch (listErr) {
      console.log("[verify-firebase] listUsers non disponible, on essaie createUser");
    }

    if (authUserId) {
      // Utilisateur existe dans auth.users → mettre à jour son mot de passe
      console.log("[verify-firebase] Mise à jour mot de passe auth.users");
      const { error: updateError } = await supabaseAdmin.auth.admin.updateUserById(
        authUserId,
        { password }
      );

      if (updateError) {
        console.error("[verify-firebase] Erreur update password:", updateError);
        return response;
      }
    } else {
      // Utilisateur n'existe pas dans auth.users → le créer
      console.log("[verify-firebase] Création auth.users");
      const { error: createError } = await supabaseAdmin.auth.admin.createUser({
        phone,
        password,
        phone_confirm: true,
      });

      if (createError) {
        console.log("[verify-firebase] createUser (info):", createError.message);
        // Peut-être déjà existant, on continue
      }
    }

    // Se connecter avec le nouveau mot de passe
    const { error: signInError } = await supabase.auth.signInWithPassword({
      phone,
      password,
    });

    if (signInError) {
      console.error("[verify-firebase] Impossible de créer session:", signInError);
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