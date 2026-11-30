import { Suspense } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { getAdminAuthState } from "@/features/admin/server/actions";
import { requireServerSession } from "@/lib/auth-session";

export const instant = false;

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireServerSession();
  const isAdmin = await getAdminAuthState();
  return (
    <Suspense fallback={<div className="min-h-[100dvh] bg-[#FAF8F2]" />}>
      <AppShell isAdmin={isAdmin}>{children}</AppShell>
    </Suspense>
  );
}
