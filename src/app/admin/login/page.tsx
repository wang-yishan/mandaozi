import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AdminLoginForm } from "@/features/admin/components/admin-login-form";
import { getAdminAuthState } from "@/features/admin/server/actions";

export default function AdminLoginPage() {
  return (
    <div className="app-theme min-h-[100dvh] bg-[var(--bg)] text-[var(--ink)] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <Suspense
          fallback={
            <div className="min-h-[320px] animate-pulse rounded-2xl bg-[var(--surface)]" />
          }
        >
          <AdminLoginContent />
        </Suspense>
      </div>
    </div>
  );
}

async function AdminLoginContent() {
  const isAdmin = await getAdminAuthState();
  if (isAdmin) {
    redirect("/admin");
  }

  return <AdminLoginForm />;
}
