import { NextResponse } from "next/server";
import { sendVerificationCode } from "@/lib/twilio";

function normalizePhone(raw: string): string {
  const cleaned = raw.replace(/[\s.-]/g, "");
  if (cleaned.startsWith("+")) return cleaned;
  if (cleaned.startsWith("237")) return `+${cleaned}`;
  return `+237${cleaned}`;
}

export async function POST(req: Request) {
  try {
    const { phone } = await req.json();
    
    if (!phone || typeof phone !== "string") {
      return NextResponse.json(
        { error: "Numéro de téléphone requis" },
        { status: 400 },
      );
    }

    const normalizedPhone = normalizePhone(phone);
    
    await sendVerificationCode(normalizedPhone);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Erreur envoi OTP :", error);
    return NextResponse.json(
      { error: "Impossible d'envoyer le code de vérification" },
      { status: 500 },
    );
  }
}