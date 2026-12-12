import { connection } from "next/server";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { getCurrentAdmin } from "@/features/auth/server/admin/session";

export default function AdminProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<div className="min-h-[100dvh] bg-[#FAF8F2]" />}>
      <AuthenticatedAdminShell>{children}</AuthenticatedAdminShell>
    </Suspense>
  );
}

async function AuthenticatedAdminShell({
  children,
}: {
  children: React.ReactNode;
}) {
  await connection();
  const admin = await getCurrentAdmin();
  if (!admin) {
    redirect("/admin/login");
  }
  if (admin.mustChangePassword) {
    redirect("/admin/change-password");
  }

  return <AppShell isAdmin>{children}</AppShell>;
}
