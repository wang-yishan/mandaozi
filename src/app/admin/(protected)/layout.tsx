import { redirect } from "next/navigation";
import { getCurrentAdmin } from "@/features/admin/server/actions";

export const dynamic = "force-dynamic";

export default async function AdminProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    redirect("/admin/login");
  }
  if (admin.mustChangePassword) {
    redirect("/admin/change-password");
  }

  return <>{children}</>;
}
