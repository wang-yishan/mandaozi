import { Suspense } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { getAdminAuthState } from "@/features/auth/server/admin/session";
import { requireServerSession } from "@/features/auth/server/session";

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<div className="min-h-[100dvh] bg-[#FAF8F2]" />}>
      <AuthenticatedAppShell>{children}</AuthenticatedAppShell>
    </Suspense>
  );
}

async function AuthenticatedAppShell({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireServerSession();
  const isAdmin = await getAdminAuthState();
  return <AppShell isAdmin={isAdmin}>{children}</AppShell>;
}
