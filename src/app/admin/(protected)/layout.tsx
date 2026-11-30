import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { getCurrentAdmin } from "@/features/admin/server/actions";

export const instant = false;

export default async function AdminProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    redirect("/admin/login");
  }
  if (admin.mustChangePassword) {
    redirect("/admin/change-password");
  }

  return <AppShell isAdmin>{children}</AppShell>;
}
