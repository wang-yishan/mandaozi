import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AdminChangePasswordForm } from "@/features/admin/components/admin-change-password-form";
import { getCurrentAdmin } from "@/features/admin/server/actions";

export default function AdminChangePasswordPage() {
  return (
    <Suspense fallback={<div className="min-h-[320px] animate-pulse rounded-2xl bg-[var(--surface)]" />}>
      <AdminChangePasswordContent />
    </Suspense>
  );
}

async function AdminChangePasswordContent() {
  const admin = await getCurrentAdmin();
  if (!admin) {
    redirect("/admin/login");
  }
  if (!admin.mustChangePassword) {
    redirect("/admin");
  }

  return <AdminChangePasswordForm username={admin.username} />;
}
