import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { LoginForm } from "@/features/auth/components/login-form";
import { getAdminAuthState } from "@/features/auth/server/admin/session";
import { isAuthSystemActive } from "@/features/auth/server/auth-system";
import { getAuthRegistrationState } from "@/features/auth/server/registration";

function LoginSkeleton() {
  return (
    <div
      className="space-y-4 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6"
      aria-busy="true"
    >
      <Skeleton className="h-8 w-40" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-11 w-full rounded-xl" />
      <Skeleton className="h-11 w-full rounded-xl" />
      <Skeleton className="h-11 w-full rounded-xl" />
    </div>
  );
}

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  return (
    <Suspense fallback={<LoginSkeleton />}>
      <LoginContent searchParams={searchParams} />
    </Suspense>
  );
}

async function LoginContent({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  const nextPath =
    typeof next === "string" && next.startsWith("/") && !next.startsWith("//")
      ? next
      : undefined;

  // Admin and user roles are mutually exclusive per browser. An active admin
  // session must never see the user login form — send it to the admin area.
  if (await getAdminAuthState()) {
    redirect("/admin");
  }

  if (!isAuthSystemActive()) {
    redirect(nextPath ?? "/dashboard");
  }

  const state = await getAuthRegistrationState();
  if (state.authenticated && state.registrationComplete) {
    redirect(nextPath ?? "/dashboard");
  }
  if (state.authenticated && !state.registrationComplete) {
    const signupPath = nextPath
      ? `/signup?next=${encodeURIComponent(nextPath)}`
      : "/signup";
    redirect(signupPath);
  }

  return <LoginForm nextPath={nextPath} />;
}

