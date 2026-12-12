import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AdminChangePasswordForm } from "@/features/auth/components/admin-change-password-form";
import { getCurrentAdmin } from "@/features/auth/server/admin/session";

export default function AdminChangePasswordPage() {
  return (
    <div className="app-theme min-h-[100dvh] bg-[var(--bg)] text-[var(--ink)] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <Suspense
          fallback={
            <div className="min-h-[320px] animate-pulse rounded-2xl bg-[var(--surface)]" />
          }
        >
          <AdminChangePasswordContent />
        </Suspense>
      </div>
    </div>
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
