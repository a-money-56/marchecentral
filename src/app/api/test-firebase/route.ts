import { NextResponse } from "next/server";
import { adminAuth } from "@/lib/firebase-admin";

export async function GET() {
  try {
    // Tenter de lister les utilisateurs Firebase (nécessite une clé valide)
    const listUsersResult = await adminAuth.listUsers(1);
    return NextResponse.json({
      success: true,
      message: "Firebase Admin SDK configuré correctement",
      userCount: listUsersResult.users.length,
    });
  } catch (error: any) {
    return NextResponse.json({
      success: false,
      error: error?.message || "Erreur inconnue",
      code: error?.code,
    }, { status: 500 });
  }
}