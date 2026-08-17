"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { createSupabaseClient } from "@/lib/supabase/client";

export function LogoutButton() {
  const router = useRouter();
  return (
    <Button
      variant="outline"
      className="w-full"
      onClick={async () => {
        await createSupabaseClient().auth.signOut();
        router.push("/auth");
        router.refresh();
      }}
    >
      Se déconnecter
    </Button>
  );
}