import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { SignupForm } from "@/features/auth/components/signup-form";
import { getAuthRegistrationState } from "@/features/auth/server/registration";
import { isAuthSystemActive } from "@/features/auth/server/auth-system";

function SignupSkeleton() {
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
    <Suspense fallback={<SignupSkeleton />}>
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
  const nextPath =
    typeof next === "string" && next.startsWith("/") && !next.startsWith("//")
      ? next
      : undefined;

  if (!isAuthSystemActive()) {
    redirect(nextPath ?? "/dashboard");
  }

  const state = await getAuthRegistrationState();

  if (state.authenticated && state.registrationComplete) {
    redirect(nextPath ?? "/dashboard");
  }

  if (state.authenticated && !state.registrationComplete) {
    return (
      <SignupForm
        nextPath={nextPath}
        initialStep="complete"
        initialPhoneNumber={state.user.phoneNumber ?? ""}
        initialName={
          state.user.name && !state.user.name.startsWith("+")
            ? state.user.name
            : ""
        }
      />
    );
  }

  return <SignupForm nextPath={nextPath} />;
}

