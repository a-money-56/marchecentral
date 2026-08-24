import type { ReactNode } from "react";
import { exigerAdmin } from "@/modules/back-office/guards";
import { AdminShell } from "@/components/admin-shell";

export default async function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  await exigerAdmin();

  return <AdminShell>{children}</AdminShell>;
}