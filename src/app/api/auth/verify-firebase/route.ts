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

    // 2. Déterminer l'ID à utiliser : toujours celui de auth.users
    let authUserId: string | null = null;

    // Chercher si l'utilisateur existe déjà dans auth.users
    const { data: listData, error: listError } = await supabaseAdmin.auth.admin.listUsers();
    if (listError) {
      console.error("[verify-firebase] Erreur listUsers:", listError);
    } else {
      const existingAuthUser = listData?.users?.find((u) => u.phone === phone);
      if (existingAuthUser) {
        authUserId = existingAuthUser.id;
        console.log("[verify-firebase] Utilisateur auth.users trouvé:", authUserId);
      }
    }

    // Si pas dans auth.users, le créer MAINTENANT (avant utilisateurs)
    const password = `firebase_${Date.now()}_${Math.random().toString(36).slice(2)}`;

    if (!authUserId) {
      console.log("[verify-firebase] Création auth.users pour:", phone);
      const { data: newAuthUser, error: createError } = await supabaseAdmin.auth.admin.createUser({
        phone,
        password,
        phone_confirm: true,
      });

      if (createError) {
        console.error("[verify-firebase] Erreur createUser:", createError);
        // Peut-être déjà existant, chercher à nouveau
        const { data: retryList } = await supabaseAdmin.auth.admin.listUsers();
        const found = retryList?.users?.find((u) => u.phone === phone);
        if (found) {
          authUserId = found.id;
        } else {
          return NextResponse.json(
            { error: "Impossible de créer le compte d'authentification" },
            { status: 500 }
          );
        }
      } else {
        authUserId = newAuthUser.user.id;
        console.log("[verify-firebase] Nouvel auth.users créé:", authUserId);
      }
    }

    if (!authUserId) {
      return NextResponse.json(
        { error: "Impossible de finaliser le compte" },
        { status: 500 }
      );
    }

    // 3. Maintenant créer/mettre à jour dans utilisateurs AVEC LE MÊME ID
    const { data: existingUser } = await supabaseAdmin
      .from("utilisateurs")
      .select("id")
      .eq("telephone", phone)
      .maybeSingle();

    if (existingUser) {
      if (existingUser.id !== authUserId) {
        // ID différent → mettre à jour pour synchroniser
        console.log("[verify-firebase] Synchronisation ID utilisateurs:", existingUser.id, "→", authUserId);
        await supabaseAdmin
          .from("utilisateurs")
          .update({ 
            id: authUserId,
            derniere_connexion: new Date().toISOString() 
          })
          .eq("id", existingUser.id);
      } else {
        // ID déjà correct → juste mettre à jour la date
        await supabaseAdmin
          .from("utilisateurs")
          .update({ derniere_connexion: new Date().toISOString() })
          .eq("id", authUserId);
      }
    } else {
      // Nouvel utilisateur → créer avec l'ID de auth.users
      const { data: newUser, error: insertError } = await supabaseAdmin
        .from("utilisateurs")
        .insert({
          id: authUserId, // ← MÊME ID que auth.users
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
          { error: "Erreur de création de profil" },
          { status: 500 }
        );
      }
      console.log("[verify-firebase] Nouvel utilisateur créé avec ID:", authUserId);
    }

    // 4. Mettre à jour le mot de passe si nécessaire et créer la session
    if (authUserId) {
      // Mettre à jour le mot de passe pour être sûr qu'il correspond
      await supabaseAdmin.auth.admin.updateUserById(authUserId, { password });
    }

    // 5. Créer la réponse et la session
    const response = NextResponse.json({ userId: authUserId });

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

    const { error: signInError } = await supabase.auth.signInWithPassword({
      phone,
      password,
    });

    if (signInError) {
      console.error("[verify-firebase] Erreur signIn:", signInError);
      return response;
    }

    console.log("[verify-firebase] Session créée avec succès, userId:", authUserId);
    return response;
  } catch (error) {
    console.error("[verify-firebase] Erreur inattendue:", error);
    return NextResponse.json(
      { error: "Erreur serveur" },
      { status: 500 }
    );
  }
}