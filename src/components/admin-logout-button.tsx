"use client";

import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { useState } from "react";

export function AdminLogoutButton() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const handleLogout = async () => {
    if (!confirm("Êtes-vous sûr de vouloir vous déconnecter ?")) return;
    
    setIsLoading(true);
    try {
      await fetch("/api/admin/logout", { method: "POST" });
      router.push("/connexion-admin");
      router.refresh();
    } catch (error) {
      console.error("Erreur lors de la déconnexion", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <button
      onClick={handleLogout}
      disabled={isLoading}
      title="Déconnexion"
      className="flex items-center justify-center gap-2 rounded-lg bg-red-500/10 px-2 py-2 text-red-600 transition-colors hover:bg-red-500/20 active:scale-95 disabled:opacity-50 sm:px-3 sm:py-2"
    >
      <LogOut className="h-5 w-5 sm:h-4 sm:w-4" />
      {/* Texte masqué sur mobile (hidden), visible à partir de sm (tablettes/PC) */}
      <span className="hidden text-sm font-medium sm:inline">
        {isLoading ? "Déconnexion..." : "Déconnexion"}
      </span>
    </button>
  );
}