import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { isAuthSystemActive } from "@/lib/auth-system";

export async function getServerSession() {
  return auth.api.getSession({
    headers: await headers(),
  });
}

export async function requireServerSession(next?: string) {
  if (!isAuthSystemActive()) {
    return getServerSession();
  }
  const session = await getServerSession();
  if (!session) {
    const target = next ? `/login?next=${encodeURIComponent(next)}` : "/login";
    redirect(target);
  }
  return session;
}
