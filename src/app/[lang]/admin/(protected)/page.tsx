import { count, desc, inArray } from "drizzle-orm";
import {
  ClipboardList,
  GraduationCap,
  Shield,
  UserRound,
  Users,
} from "lucide-react";
import Link from "next/link";
import { connection } from "next/server";
import { getLocale } from "next-intl/server";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDateTime } from "@/i18n/formatters";
import type { AppLocale } from "@/i18n/routing";
import { db } from "@/db";
import { intensiveRegistrations, users } from "@/db/schema";
import { listClassesForAdmin } from "@/db/repositories/classes.repo";
import { adminLogoutAction } from "@/features/auth/server/admin/actions";
import { getCurrentAdmin } from "@/features/auth/server/admin/session";
import { AssignIntensiveToClassShortcut } from "@/modules/classes/components/assign-intensive-to-class";

type CountRow = { value: number | string | bigint | null };

function toNumber(value: CountRow["value"]) {
  if (typeof value === "number") return value;
  if (typeof value === "bigint") return Number(value);
  if (typeof value === "string") return Number(value);
  return 0;
}

async function getDashboardData() {
  const [
    usersCountRow,
    adminsCountRow,
    intensiveCountRow,
    recentUsers,
    recentIntensive,
    classOptions,
  ] = await Promise.all([
    db.select({ value: count() }).from(users).get() as Promise<
      CountRow | undefined
    >,
    db
      .select({ value: count() })
      .from(users)
      .where(inArray(users.role, ["admin", "owner"]))
      .get() as Promise<CountRow | undefined>,
    db.select({ value: count() }).from(intensiveRegistrations).get() as Promise<
      CountRow | undefined
    >,
    db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        username: users.username,
        role: users.role,
        createdAt: users.createdAt,
      })
      .from(users)
      .orderBy(desc(users.createdAt))
      .limit(8)
      .all(),
    db
      .select({
        id: intensiveRegistrations.id,
        fullName: intensiveRegistrations.fullName,
        phoneNumber: intensiveRegistrations.phoneNumber,
        batchNumber: intensiveRegistrations.batchNumber,
        createdAt: intensiveRegistrations.createdAt,
      })
      .from(intensiveRegistrations)
      .orderBy(desc(intensiveRegistrations.createdAt))
      .limit(6)
      .all(),
    listClassesForAdmin().then((items) =>
      items
        .filter((c) => c.status !== "archived")
        .map((c) => ({
          id: c.id,
          name: c.name,
          code: c.code,
          status: c.status,
          enrolledCount: c.enrolledCount,
          maxStudentCapacity: c.maxStudentCapacity,
        })),
    ),
  ]);

  return {
    totalUsers: toNumber(usersCountRow?.value ?? 0),
    totalAdmins: toNumber(adminsCountRow?.value ?? 0),
    totalIntensive: toNumber(intensiveCountRow?.value ?? 0),
    recentUsers,
    recentIntensive,
    classOptions,
  };
}

function formatDate(value: Date | number | string | null | undefined, locale: AppLocale) {
  if (!value) return "—";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return formatDateTime(date, locale, { dateStyle: "medium", timeStyle: "short" });
}

function StatCard({
  icon: Icon,
  label,
  value,
  hint,
}: {
  icon: typeof Users;
  label: string;
  value: number;
  hint: string;
}) {
  return (
    <div className="min-w-0 rounded-[20px] border border-[var(--line)] bg-[var(--surface)] p-4 shadow-[var(--shadow-card)] sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-[var(--muted)] sm:text-sm">
            {label}
          </p>
          <p className="mt-2 text-2xl font-black tracking-tight text-[var(--ink)] sm:text-3xl">
            {value}
          </p>
        </div>
        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-[var(--primary-soft)] text-[var(--primary)] sm:h-11 sm:w-11">
          <Icon size={20} />
        </div>
      </div>
      <p className="mt-3 text-[11px] leading-snug text-[var(--muted)] sm:text-xs">
        {hint}
      </p>
    </div>
  );
}

function AdminDashboardSkeleton() {
  return (
    <div className="min-w-0 max-w-full" aria-busy="true" aria-label="Loading dashboard">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-3">
          <Skeleton className="h-7 w-28 rounded-full" />
          <Skeleton className="h-9 w-56" />
          <Skeleton className="h-4 w-72 max-w-full" />
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-11 w-28 rounded-xl" />
          <Skeleton className="h-11 w-32 rounded-xl" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="rounded-[20px] border border-[var(--line)] bg-[var(--surface)] p-4 sm:p-5">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="mt-3 h-8 w-16" />
            <Skeleton className="mt-3 h-3 w-full" />
          </div>
        ))}
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <Skeleton className="h-[420px] rounded-[24px]" />
        <Skeleton className="h-[420px] rounded-[24px]" />
      </div>
      <Skeleton className="mt-6 h-44 rounded-[24px]" />
    </div>
  );
}

export default function AdminPage() {
  return (
    <Suspense fallback={<AdminDashboardSkeleton />}>
      <AdminDashboardContent />
    </Suspense>
  );
}

async function AdminDashboardContent() {
  await connection();
  const locale = (await getLocale()) as AppLocale;
  const [admin, data] = await Promise.all([
    getCurrentAdmin(),
    getDashboardData(),
  ]);

  return (
    <div className="min-w-0 max-w-full text-[var(--ink)]">
      <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--surface)] px-3 py-1 text-xs font-bold text-[var(--muted)]">
            <Shield size={14} className="text-[var(--primary)]" />
            Admin Area
          </div>
          <h1 className="text-2xl font-black tracking-tight sm:text-3xl">
            Dashboard Admin
          </h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Selamat datang, {admin?.displayName || admin?.username || "Admin"}.
            Kelola dan pantau data aplikasi.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
          <Link
            href="/home"
            className="inline-flex h-11 items-center justify-center rounded-xl border border-[var(--line)] bg-[var(--surface)] px-4 text-sm font-bold text-[var(--ink)] transition hover:bg-[var(--bg)]"
          >
            Buka App
          </Link>
          <form action={adminLogoutAction} className="contents sm:block">
            <button
              type="submit"
              className="inline-flex h-11 w-full items-center justify-center rounded-xl bg-[var(--primary)] px-4 text-sm font-bold text-white transition hover:bg-[var(--primary-strong)] sm:w-auto"
            >
              Keluar Admin
            </button>
          </form>
        </div>
      </header>

      <section className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard
          icon={Users}
          label="Total Users"
          value={data.totalUsers}
          hint="Semua akun terdaftar di tabel users"
        />
        <StatCard
          icon={Shield}
          label="Admin / Owner"
          value={data.totalAdmins}
          hint="User dengan role admin atau owner"
        />
        <StatCard
          icon={GraduationCap}
          label="Intensive Registrations"
          value={data.totalIntensive}
          hint="Total pendaftaran kelas intensive"
        />
        <StatCard
          icon={ClipboardList}
          label="Akses Admin"
          value={admin?.mustChangePassword ? 0 : 1}
          hint={
            admin?.mustChangePassword
              ? "Password masih perlu diganti"
              : "Akun admin aktif dan siap dipakai"
          }
        />
      </section>

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <section className="min-w-0 rounded-[24px] border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[var(--shadow-card)] sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-black">User Terbaru</h2>
              <p className="text-sm text-[var(--muted)]">
                8 akun terbaru yang masuk ke sistem.
              </p>
            </div>
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--primary-soft)] text-[var(--primary)]">
              <UserRound size={18} />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--line)] text-[var(--muted)]">
                  <th className="py-3 pr-3 font-semibold">User</th>
                  <th className="py-3 pr-3 font-semibold">Role</th>
                  <th className="py-3 pr-3 font-semibold">Username</th>
                  <th className="py-3 font-semibold">Dibuat</th>
                </tr>
              </thead>
              <tbody>
                {data.recentUsers.map(
                  (u: (typeof data.recentUsers)[number]) => (
                    <tr
                      key={u.id}
                      className="border-b border-[var(--line)]/60 last:border-0"
                    >
                      <td className="py-3 pr-3">
                        <div className="font-semibold text-[var(--ink)]">
                          {u.name || "—"}
                        </div>
                        <div className="text-xs text-[var(--muted)]">
                          {u.email}
                        </div>
                      </td>
                      <td className="py-3 pr-3">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold ${
                            u.role === "admin" || u.role === "owner"
                              ? "bg-[var(--primary-soft)] text-[var(--primary)]"
                              : "bg-[var(--bg)] text-[var(--muted)]"
                          }`}
                        >
                          {u.role || "user"}
                        </span>
                      </td>
                      <td className="py-3 pr-3 text-[var(--muted)]">
                        {u.username || "—"}
                      </td>
                      <td className="py-3 text-[var(--muted)]">
                        {formatDate(u.createdAt, locale)}
                      </td>
                    </tr>
                  ),
                )}
                {data.recentUsers.length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="py-6 text-center text-[var(--muted)]"
                    >
                      Belum ada user.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </section>

        <section className="min-w-0 rounded-[24px] border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[var(--shadow-card)] sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-black">Pendaftaran Intensive</h2>
              <p className="text-sm text-[var(--muted)]">
                6 pendaftaran terbaru.{" "}
                <Link
                  href="/admin/online-class"
                  className="font-semibold text-[var(--primary)] hover:underline"
                >
                  Kelola semua
                </Link>
              </p>
            </div>
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--primary-soft)] text-[var(--primary)]">
              <GraduationCap size={18} />
            </div>
          </div>

          <div className="space-y-3">
            {data.recentIntensive.map(
              (r: (typeof data.recentIntensive)[number]) => (
                <div
                  key={r.id}
                  className="rounded-2xl border border-[var(--line)] bg-[var(--bg)]/40 p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="truncate font-semibold text-[var(--ink)]">
                        {r.fullName}
                      </div>
                      <div className="truncate text-xs text-[var(--muted)]">
                        {r.phoneNumber}
                      </div>
                    </div>
                    <span className="shrink-0 rounded-full bg-[var(--primary-soft)] px-2.5 py-1 text-xs font-bold text-[var(--primary)]">
                      Batch {r.batchNumber}
                    </span>
                  </div>
                  <div className="mt-2 text-xs text-[var(--muted)]">
                    {formatDate(r.createdAt, locale)}
                  </div>
                  <AssignIntensiveToClassShortcut
                    intensiveRegistrationId={r.id}
                    classes={data.classOptions}
                    compact
                  />
                </div>
              ),
            )}
            {data.recentIntensive.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[var(--line)] px-4 py-8 text-center text-sm text-[var(--muted)]">
                Belum ada pendaftaran intensive.
              </div>
            ) : null}
          </div>
        </section>
      </div>

      <section className="mt-6 rounded-[24px] border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[var(--shadow-card)] sm:p-6">
        <h2 className="text-lg font-black">Info Akun Admin</h2>
        <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <div className="min-w-0 rounded-2xl border border-[var(--line)] p-4">
            <div className="text-xs font-semibold text-[var(--muted)]">
              Nama
            </div>
            <div className="mt-1 truncate font-bold">
              {admin?.displayName || "—"}
            </div>
          </div>
          <div className="min-w-0 rounded-2xl border border-[var(--line)] p-4">
            <div className="text-xs font-semibold text-[var(--muted)]">
              Username
            </div>
            <div className="mt-1 truncate font-bold">
              {admin?.username || "—"}
            </div>
          </div>
          <div className="min-w-0 rounded-2xl border border-[var(--line)] p-4">
            <div className="text-xs font-semibold text-[var(--muted)]">
              Role
            </div>
            <div className="mt-1 truncate font-bold capitalize">
              {admin?.role || "—"}
            </div>
          </div>
          <div className="min-w-0 rounded-2xl border border-[var(--line)] p-4">
            <div className="text-xs font-semibold text-[var(--muted)]">
              Status Password
            </div>
            <div className="mt-1 font-bold">
              {admin?.mustChangePassword ? "Wajib ganti" : "Aman"}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
