import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { SignupForm } from "@/features/auth/components/signup-form";
import { getAdminAuthState } from "@/features/auth/server/admin/session";
import { isAuthSystemActive } from "@/features/auth/server/auth-system";
import { getAuthRegistrationState } from "@/features/auth/server/registration";
import { redirect } from "@/i18n/navigation";
import { getLocale } from "@/i18n/server";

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
  const locale = await getLocale();

  // Admin and user roles are mutually exclusive per browser. An active admin
  // session must never see the user signup form — send it to the admin area.
  if (await getAdminAuthState()) {
    redirect({ href: "/admin", locale });
  }

  if (!isAuthSystemActive()) {
    redirect({ href: nextPath ?? "/dashboard", locale });
  }

  const state = await getAuthRegistrationState();

  if (state.authenticated && state.registrationComplete) {
    redirect({ href: nextPath ?? "/dashboard", locale });
  }

  if (state.authenticated && !state.registrationComplete) {
    return (
      <SignupForm
        nextPath={nextPath}
        initialStep="complete"
        initialPhoneNumber={state.user.phoneNumber ?? ""}
        initialEmail={
          state.user.email &&
          !state.user.email.endsWith("@phone.mandaozi.local")
            ? state.user.email
            : ""
        }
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
