import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AdminLoginForm } from "@/features/admin/components/admin-login-form";
import { getAdminAuthState } from "@/features/admin/server/actions";

export default function AdminLoginPage() {
  return (
    <Suspense fallback={<div className="min-h-[320px] animate-pulse rounded-2xl bg-[var(--surface)]" />}>
      <AdminLoginContent />
    </Suspense>
  );
}

async function AdminLoginContent() {
  const isAdmin = await getAdminAuthState();
  if (isAdmin) {
    redirect("/admin");
  }

  return <AdminLoginForm />;
}
