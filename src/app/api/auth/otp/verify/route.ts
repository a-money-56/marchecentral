import { NextResponse } from "next/server";
import { verifyCode } from "@/lib/twilio";
import { createSupabaseAdmin } from "@/lib/supabase/admin";
import { createSupabaseServer } from "@/lib/supabase/server";

function normalizePhone(raw: string): string {
  const cleaned = raw.replace(/[\s.-]/g, "");
  if (cleaned.startsWith("+")) return cleaned;
  if (cleaned.startsWith("237")) return `+${cleaned}`;
  return `+237${cleaned}`;
}

export async function POST(req: Request) {
  try {
    const { phone, code } = await req.json();

    if (!phone || !code) {
      return NextResponse.json(
        { error: "Numéro et code requis" },
        { status: 400 },
      );
    }

    const normalizedPhone = normalizePhone(phone);

    // Vérifier le code via Twilio Verify
    const isValid = await verifyCode(normalizedPhone, code);

    if (!isValid) {
      return NextResponse.json(
        { error: "Code invalide ou expiré" },
        { status: 400 },
      );
    }

    // Code valide → créer ou mettre à jour l'utilisateur dans Supabase
    const admin = createSupabaseAdmin();

    // Chercher si l'utilisateur existe déjà
    const { data: existingUser } = await admin
      .from("utilisateurs")
      .select("id")
      .eq("telephone", normalizedPhone)
      .maybeSingle();

    let userId: string;

    if (existingUser) {
      // Utilisateur existant → mettre à jour la date de dernière connexion
      userId = existingUser.id;
      await admin
        .from("utilisateurs")
        .update({ derniere_connexion: new Date().toISOString() })
        .eq("id", userId);
    } else {
      // Nouvel utilisateur → créer le compte
      const { data: newUser, error: createError } = await admin
        .from("utilisateurs")
        .insert({
          telephone: normalizedPhone,
          boutique_activee: false,
          verifie: false,
          derniere_connexion: new Date().toISOString(),
        })
        .select("id")
        .single();

      if (createError || !newUser) {
        console.error("Erreur création utilisateur :", createError);
        return NextResponse.json(
          { error: "Impossible de créer le compte" },
          { status: 500 },
        );
      }

      userId = newUser.id;
    }

    // Créer une session Supabase Auth (pour que le middleware puisse vérifier l'auth)
    const supabase = await createSupabaseServer();
    const { error: signInError } = await supabase.auth.signInWithPassword({
      phone: normalizedPhone,
      password: `otp_${code}_${Date.now()}`, // Mot de passe factice (jamais utilisé)
    });

    // Si signInWithPassword échoue (utilisateur n'existe pas dans Supabase Auth),
    // on crée le compte Auth Supabase
    if (signInError) {
      const { error: signUpError } = await supabase.auth.signUp({
        phone: normalizedPhone,
        password: `temp_${Date.now()}_${Math.random()}`,
      });

      if (signUpError) {
        console.error("Erreur création compte Auth :", signUpError);
        return NextResponse.json(
          { error: "Impossible de finaliser la connexion" },
          { status: 500 },
        );
      }
    }

    return NextResponse.json({ success: true, userId });
  } catch (error) {
    console.error("Erreur vérification OTP :", error);
    return NextResponse.json(
      { error: "Erreur lors de la vérification" },
      { status: 500 },
    );
  }
}