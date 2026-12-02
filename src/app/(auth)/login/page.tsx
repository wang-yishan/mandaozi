import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AuthForm } from "@/components/auth/auth-form";
import { Skeleton } from "@/components/ui/skeleton";
import { isAuthSystemActive } from "@/lib/auth-system";
import { AUTH_COPY } from "@/lib/i18n";

function AuthFormSkeleton() {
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
    <Suspense fallback={<AuthFormSkeleton />}>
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
  if (!isAuthSystemActive()) {
    redirect(next || "/home");
  }

  const safeNext = next?.startsWith("/") ? next : "/home";

  return (
    <AuthForm
      mode="login"
      next={safeNext}
      title={AUTH_COPY.loginTitle}
      subtitle={AUTH_COPY.loginSubtitle}
    />
  );
}
