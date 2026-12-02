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

export default function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  return (
    <Suspense fallback={<AuthFormSkeleton />}>
      <SignupContent searchParams={searchParams} />
    </Suspense>
  );
}

async function SignupContent({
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
      mode="signup"
      next={safeNext}
      title={AUTH_COPY.signupTitle}
      subtitle={AUTH_COPY.signupSubtitle}
    />
  );
}
