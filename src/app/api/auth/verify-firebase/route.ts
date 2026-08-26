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

    const password = `firebase_${Date.now()}_${phone.slice(-4)}`;
    let authUserId: string;

    // 2. Chercher d'abord dans NOTRE table 'utilisateurs' (fiable, pas de SMS)
    const { data: existingUser } = await supabaseAdmin
      .from("utilisateurs")
      .select("id")
      .eq("telephone", phone)
      .maybeSingle();

    if (existingUser) {
      authUserId = existingUser.id;
      console.log("[verify-firebase] Utilisateur trouvé dans 'utilisateurs', ID:", authUserId);
      
      // Essayer de mettre à jour le mot de passe dans auth.users
      const { error: updateError } = await supabaseAdmin.auth.admin.updateUserById(authUserId, { password });
      
      if (updateError) {
        console.log("[verify-firebase] Update password échoué, tentative de création fallback...");
        
        // Tenter de créer, si "phone_exists", c'est une désynchronisation d'ID
        const { data: newUser, error: createError } = await supabaseAdmin.auth.admin.createUser({
          phone,
          password,
          phone_confirm: true,
        });
        
        if (createError && (createError.message?.includes("already registered") || createError.code === "phone_exists")) {
          console.log("[verify-firebase] Désynchronisation détectée. Recherche du vrai ID auth.users...");
          
          // Dernier recours : listUsers (encapsulé pour ne pas crasher la route)
          try {
            const { data: listData } = await supabaseAdmin.auth.admin.listUsers();
            const found = listData?.users?.find((u) => u.phone === phone);
            
            if (found) {
              authUserId = found.id;
              console.log("[verify-firebase] Désynchronisation corrigée, ID auth.users:", authUserId);
              
              // Corriger la table utilisateurs avec le bon ID
              await supabaseAdmin
                .from("utilisateurs")
                .update({ id: authUserId })
                .eq("id", existingUser.id);
                
              // Et mettre à jour le mot de passe
              await supabaseAdmin.auth.admin.updateUserById(authUserId, { password });
            } else {
              throw new Error("Utilisateur introuvable dans listUsers");
            }
          } catch (listErr) {
            console.error("[verify-firebase] listUsers a échoué, impossible de corriger:", listErr);
            return NextResponse.json(
              { error: "Erreur de synchronisation du compte. Réessayez ou contactez le support." },
              { status: 500 }
            );
          }
        } else if (createError) {
          console.error("[verify-firebase] Erreur création fallback:", createError);
          return NextResponse.json({ error: "Erreur de compte" }, { status: 500 });
        } else {
          authUserId = newUser.user.id;
          console.log("[verify-firebase] Utilisateur recréé dans auth.users avec ID:", authUserId);
          await supabaseAdmin.from("utilisateurs").update({ id: authUserId }).eq("id", existingUser.id);
        }
      }
    } else {
      // 3. Nouvel utilisateur : créer dans auth.users d'abord
      const { data: newAuthUser, error: createError } = await supabaseAdmin.auth.admin.createUser({
        phone,
        password,
        phone_confirm: true,
      });

      if (createError) {
        console.error("[verify-firebase] Erreur création auth.users:", createError);
        return NextResponse.json({ error: "Erreur de création du compte" }, { status: 500 });
      }

      authUserId = newAuthUser.user.id;
      console.log("[verify-firebase] Nouvel utilisateur auth.users créé, ID:", authUserId);

      // Insérer dans la table utilisateurs avec le MÊME ID
      const { error: insertError } = await supabaseAdmin
        .from("utilisateurs")
        .insert({
          id: authUserId,
          telephone: phone,
          boutique_activee: false,
          verifie: false,
          derniere_connexion: new Date().toISOString(),
        });

      if (insertError) {
        console.error("[verify-firebase] Erreur insertion utilisateurs:", insertError);
        return NextResponse.json({ error: "Erreur de profil" }, { status: 500 });
      }
    }

    // 4. Créer la réponse et injecter les cookies de session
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

    // 5. Se connecter pour générer les cookies
    const { error: signInError } = await supabase.auth.signInWithPassword({
      phone,
      password,
    });

    if (signInError) {
      console.error("[verify-firebase] Erreur finale de connexion:", signInError);
    } else {
      console.log("[verify-firebase] Session créée avec succès pour:", authUserId);
    }

    return response;
  } catch (error) {
    console.error("[verify-firebase] Erreur inattendue:", error);
    return NextResponse.json(
      { error: "Erreur serveur" },
      { status: 500 }
    );
  }
}