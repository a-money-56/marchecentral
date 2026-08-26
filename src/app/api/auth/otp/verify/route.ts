import { createClient } from "@supabase/supabase-js";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { verifyCode } from "@/lib/twilio";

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
    const { phone, code } = await req.json();

    if (!phone || !code) {
      return NextResponse.json(
        { error: "Téléphone et code requis" },
        { status: 400 }
      );
    }

    // 1. Vérifier le code Twilio
    const isValid = await verifyCode(phone, code);
    if (!isValid) {
      return NextResponse.json(
        { error: "Code invalide ou expiré" },
        { status: 400 }
      );
    }

    // Mot de passe déterministe pour la session
    const password = `twilio_${Date.now()}_${phone.slice(-4)}`;
    let authUserId: string;

    // 2. Chercher d'abord dans NOTRE table 'utilisateurs' (pas de blocage Supabase ici)
    const { data: existingUser, error: searchError } = await supabaseAdmin
      .from("utilisateurs")
      .select("id")
      .eq("telephone", phone)
      .maybeSingle();

    if (searchError) {
      console.error("[otp/verify] Erreur recherche utilisateurs:", searchError);
      return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
    }

    if (existingUser) {
      // L'utilisateur existe déjà, on récupère son ID
      authUserId = existingUser.id;
      console.log("[otp/verify] Utilisateur trouvé, ID:", authUserId);

      // On met à jour son mot de passe dans auth.users pour pouvoir se connecter
      await supabaseAdmin.auth.admin.updateUserById(authUserId, { password });
    } else {
      // Nouvel utilisateur : on le crée dans auth.users
      const { data: newAuthUser, error: createError } = await supabaseAdmin.auth.admin.createUser({
        phone,
        password,
        phone_confirm: true,
      });

      if (createError) {
        console.error("[otp/verify] Erreur création auth.users:", createError);
        return NextResponse.json({ error: "Erreur de création du compte" }, { status: 500 });
      }

      authUserId = newAuthUser.user.id;
      console.log("[otp/verify] Nouvel utilisateur créé, ID:", authUserId);

      // On l'insère dans notre table 'utilisateurs' avec le même ID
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
        console.error("[otp/verify] Erreur insertion utilisateurs:", insertError);
        return NextResponse.json({ error: "Erreur de profil" }, { status: 500 });
      }
    }

    // 3. Créer la réponse et injecter les cookies de session Supabase
    const response = NextResponse.json({ success: true, userId: authUserId });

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
              response.cookies.set(name, value, options); // CRUCIAL : écrit le cookie dans la réponse
            });
          },
        },
      }
    );

    // 4. Se connecter pour générer les cookies
    const { error: signInError } = await supabase.auth.signInWithPassword({
      phone,
      password,
    });

    if (signInError) {
      console.error("[otp/verify] Erreur finale de connexion:", signInError);
      // On retourne quand même la réponse, mais la session sera invalide
    } else {
      console.log("[otp/verify] Session créée avec succès pour:", authUserId);
    }

    return response;
  } catch (error) {
    console.error("[otp/verify] Erreur inattendue:", error);
.
    return NextResponse.json(
      { error: "Erreur serveur" },
      { status: 500 }
    );
  }
}