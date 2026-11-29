import { Shield } from "lucide-react";
import { adminLogoutAction } from "@/features/admin/server/actions";

export const dynamic = "force-dynamic";

export default function AdminPage() {
  return (
    <div className="app-theme min-h-[100dvh] bg-[var(--bg)] text-[var(--ink)]">
      <div className="mx-auto w-full max-w-[960px] px-4 py-10 sm:px-6">
        <div className="rounded-[24px] border border-[var(--line)] bg-[var(--surface)] p-6 shadow-[var(--shadow-card)] sm:p-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <div className="mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-[var(--primary-soft)] text-[var(--primary)]">
                <Shield size={22} />
              </div>
              <h1 className="text-2xl font-black">Admin / Owner</h1>
              <p className="mt-1 text-sm text-[var(--muted)]">
                Area admin aplikasi. Login sementara aktif dengan password yang
                dikonfigurasi.
              </p>
            </div>
            <form action={adminLogoutAction}>
              <button
                type="submit"
                className="inline-flex h-11 items-center justify-center rounded-xl border border-[var(--line)] px-4 text-sm font-bold text-[var(--ink)] transition hover:bg-[var(--bg)]"
              >
                Keluar Admin
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
