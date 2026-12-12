import {
  CalendarClock,
  GraduationCap,
  Layers3,
  Phone,
  UserRound,
  Users,
} from "lucide-react";
import { Link } from "@/i18n/navigation";
import { connection } from "next/server";
import { getLocale, getTranslations } from "next-intl/server";
import type { Metadata } from "next";
import { Suspense } from "react";
import { formatDateTime } from "@/i18n/formatters";
import type { AppLocale } from "@/i18n/routing";
import { PageSkeleton } from "@/components/shared/page-skeleton";
import { listClassesForAdmin } from "@/db/repositories/classes.repo";
import { listIntensiveRegistrationsForAdmin } from "@/db/repositories/intensive.repo";
import { CATALOG } from "@/modules/catalog/constants/catalog";
import { AssignIntensiveToClassShortcut } from "@/modules/classes/components/assign-intensive-to-class";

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
  value: number | string;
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

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const t = await getTranslations({ locale: lang, namespace: "classes" });
  const base = "/admin/online-class";
  return { title: t("onlineClass"), alternates: { languages: { id: `/id${base}`, en: `/en${base}`, "x-default": `/id${base}` } } };
}

export default function AdminOnlineClassPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <PageContent />
    </Suspense>
  );
}

async function PageContent() {
  await connection();
  const locale = (await getLocale()) as AppLocale;
  const t = await getTranslations("classes");
  const [registrations, classes] = await Promise.all([
    listIntensiveRegistrationsForAdmin(),
    listClassesForAdmin(),
  ]);
  const classOptions = classes
    .filter((c) => c.status !== "archived")
    .map((c) => ({
      id: c.id,
      name: c.name,
      code: c.code,
      status: c.status,
      enrolledCount: c.enrolledCount,
      maxStudentCapacity: c.maxStudentCapacity,
    }));
  const intensiveCatalog = CATALOG.filter((item) => item.group === "intensive");

  const totalRegistrations = registrations.length;
  const batchNumbers = Array.from(
    new Set(registrations.map((r) => r.batchNumber)),
  ).sort((a, b) => a - b);
  const totalBatches = batchNumbers.length;
  const referralsUsed = registrations.filter((r) => r.referralCodeUsed).length;
  const registeredAccounts = registrations.filter((r) => r.userId).length;
  const latestRegistration = registrations[0]?.createdAt;

  const batchSummary = batchNumbers.map((batchNumber) => {
    const rows = registrations.filter((r) => r.batchNumber === batchNumber);
    return {
      batchNumber,
      count: rows.length,
      latestAt: rows[0]?.createdAt,
    };
  });

  return (
    <div className="min-w-0 max-w-full text-[var(--ink)]">
      <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--surface)] px-3 py-1 text-xs font-bold text-[var(--muted)]">
            <GraduationCap size={14} className="text-[var(--primary)]" />
            {t("onlineClass")}
          </div>
          <h1 className="text-2xl font-black tracking-tight sm:text-3xl">
            {t("onlineClass")}
          </h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            {t("onlineClassDesc")}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/online-class/classes"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[var(--primary)] px-4 text-sm font-bold text-white transition hover:opacity-95"
          >
            <Layers3 size={16} /> {t("classBatchManagement")}
          </Link>
          <Link
            href="/admin"
            className="inline-flex h-11 items-center justify-center rounded-xl border border-[var(--line)] bg-[var(--surface)] px-4 text-sm font-bold text-[var(--ink)] transition hover:bg-[var(--bg)]"
          >
            {t("backToDashboard")}
          </Link>
        </div>
      </header>

      <section className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard
          icon={Users}
          label={t("totalIntensiveRegistrants")}
          value={totalRegistrations}
          hint={t("totalIntensiveRegistrantsHint")}
        />
        <StatCard
          icon={Layers3}
          label={t("totalBatches")}
          value={totalBatches}
          hint={t("totalBatchesHint")}
        />
        <StatCard
          icon={UserRound}
          label={t("registrantsWithAccount")}
          value={registeredAccounts}
          hint={t("registrantsWithAccountHint")}
        />
        <StatCard
          icon={CalendarClock}
          label={t("referralUsed")}
          value={referralsUsed}
          hint={
            latestRegistration
              ? `${t("latest")}: ${formatDate(latestRegistration, locale)}`
              : t("noRegistrations")
          }
        />
      </section>

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <section className="min-w-0 rounded-[24px] border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[var(--shadow-card)] sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-black">
                {t("intensiveRegistrations")}
              </h2>
              <p className="text-sm text-[var(--muted)]">
                {t("intensiveRegistrationsDesc")}
              </p>
            </div>
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--primary-soft)] text-[var(--primary)]">
              <GraduationCap size={18} />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[1120px] text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--line)] text-[var(--muted)]">
                  <th className="py-3 pr-3 font-semibold">{t("registrant")}</th>
                  <th className="py-3 pr-3 font-semibold">{t("interestedClass")}</th>
                  <th className="py-3 pr-3 font-semibold">{t("contact")}</th>
                  <th className="py-3 pr-3 font-semibold">{t("batchCol")}</th>
                  <th className="py-3 pr-3 font-semibold">{t("referral")}</th>
                  <th className="py-3 pr-3 font-semibold">{t("account")}</th>
                  <th className="py-3 pr-3 font-semibold">{t("createdAt")}</th>
                  <th className="py-3 font-semibold">{t("assignClass")}</th>
                </tr>
              </thead>
              <tbody>
                {registrations.map((r) => (
                  <tr
                    key={r.id}
                    className="border-b border-[var(--line)]/60 align-top last:border-0"
                  >
                    <td className="py-3 pr-3">
                      <div className="font-semibold text-[var(--ink)]">
                        {r.fullName}
                      </div>
                      <div className="text-xs text-[var(--muted)]">
                        {t("age")} {r.age} • ID {r.id.slice(0, 8)}
                      </div>
                    </td>
                    <td className="py-3 pr-3 text-sm text-[var(--ink)]">
                      {r.interestedClass ?? "—"}
                    </td>
                    <td className="py-3 pr-3">
                      <div className="flex items-center gap-1.5 text-[var(--ink)]">
                        <Phone size={14} className="text-[var(--muted)]" />
                        <span>{r.phoneNumber}</span>
                      </div>
                      <div className="mt-1 text-xs text-[var(--muted)]">
                        Norm: {r.phoneNumberNormalized}
                      </div>
                    </td>
                    <td className="py-3 pr-3">
                      <span className="inline-flex rounded-full bg-[var(--primary-soft)] px-2.5 py-1 text-xs font-bold text-[var(--primary)]">
                        Batch {r.batchNumber}
                      </span>
                    </td>
                    <td className="py-3 pr-3 text-xs text-[var(--muted)]">
                      {r.referralCodeUsed ? (
                        <div>
                          <div className="font-semibold text-[var(--ink)]">
                            {r.referralCodeUsed}
                          </div>
                          <div>Referrer: {r.referredByUserId ?? "—"}</div>
                        </div>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="py-3 pr-3 text-xs text-[var(--muted)]">
                      {r.userId ? (
                        <span className="inline-flex rounded-full bg-[var(--bg)] px-2.5 py-1 font-semibold text-[var(--ink)]">
                          {t("userConnected")}
                        </span>
                      ) : (
                        <span className="inline-flex rounded-full bg-[var(--bg)] px-2.5 py-1 font-semibold">
                          Guest
                        </span>
                      )}
                      {r.userId ? (
                        <div className="mt-1 break-all">{r.userId}</div>
                      ) : null}
                    </td>
                    <td className="py-3 pr-3 text-[var(--muted)]">
                      {formatDate(r.createdAt, locale)}
                    </td>
                    <td className="py-3 min-w-[220px]">
                      <AssignIntensiveToClassShortcut
                        intensiveRegistrationId={r.id}
                        classes={classOptions}
                      />
                    </td>
                  </tr>
                ))}
                {registrations.length === 0 ? (
                  <tr>
                    <td
                      colSpan={8}
                      className="py-8 text-center text-[var(--muted)]"
                    >
                      {t("noIntensiveRegistrations")}
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </section>

        <div className="space-y-6">
          <section className="rounded-[24px] border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[var(--shadow-card)] sm:p-6">
            <h2 className="text-lg font-black">{t("batchSummary")}</h2>
            <p className="mt-1 text-sm text-[var(--muted)]">
              {t("batchSummaryDesc")}
            </p>
            <div className="mt-4 space-y-3">
              {batchSummary.map((batch) => (
                <div
                  key={batch.batchNumber}
                  className="rounded-2xl border border-[var(--line)] bg-[var(--bg)]/40 p-4"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="font-semibold text-[var(--ink)]">
                      Batch {batch.batchNumber}
                    </div>
                    <span className="rounded-full bg-[var(--primary-soft)] px-2.5 py-1 text-xs font-bold text-[var(--primary)]">
                      {batch.count}/10
                    </span>
                  </div>
                  <div className="mt-1 text-xs text-[var(--muted)]">
                    {t("latest")}: {formatDate(batch.latestAt, locale)}
                  </div>
                </div>
              ))}
              {batchSummary.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[var(--line)] px-4 py-8 text-center text-sm text-[var(--muted)]">
                  {t("noBatchData")}
                </div>
              ) : null}
            </div>
          </section>

          <section className="rounded-[24px] border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[var(--shadow-card)] sm:p-6">
            <h2 className="text-lg font-black">{t("domainNotes")}</h2>
            <ul className="mt-3 space-y-2 text-sm text-[var(--muted)]">
              <li>
                <span className="font-semibold text-[var(--ink)]">
                  Registrasi intensive
                </span>{" "}
                adalah data pendaftaran/wishlist di{" "}
                <code>intensive_registrations</code>.
              </li>
              <li>
                <span className="font-semibold text-[var(--ink)]">
                  intensiveEnrolled
                </span>{" "}
                di profil user adalah flag gate akses premium; bukan sama dengan
                baris registrasi.
              </li>
              <li>
                Belum ada tabel DB untuk jadwal/sesi/materi/tugas/assessment
                kelas online selain registrasi intensive.
              </li>
            </ul>
          </section>
        </div>
      </div>

      <section className="mt-6 rounded-[24px] border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[var(--shadow-card)] sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-black">
              Inventaris Online Class di Produk
            </h2>
            <p className="text-sm text-[var(--muted)]">
              Item katalog group <code>intensive</code> yang saat ini terdaftar
              di produk. Ini adalah permukaan fitur; sebagian besar belum punya
              backend/data khusus.
            </p>
          </div>
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-[var(--primary-soft)] text-[var(--primary)]">
            <Layers3 size={18} />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--line)] text-[var(--muted)]">
                <th className="py-3 pr-3 font-semibold">Fitur</th>
                <th className="py-3 pr-3 font-semibold">Status</th>
                <th className="py-3 pr-3 font-semibold">Route/Action</th>
                <th className="py-3 font-semibold">Catatan</th>
              </tr>
            </thead>
            <tbody>
              {intensiveCatalog.map((item) => (
                <tr
                  key={item.id}
                  className="border-b border-[var(--line)]/60 align-top last:border-0"
                >
                  <td className="py-3 pr-3">
                    <div className="font-semibold text-[var(--ink)]">
                      {item.title}
                    </div>
                    <div className="text-xs text-[var(--muted)]">{item.id}</div>
                  </td>
                  <td className="py-3 pr-3">
                    <span className="inline-flex rounded-full bg-[var(--bg)] px-2.5 py-1 text-xs font-bold text-[var(--muted)]">
                      {item.intensive ? "Gated intensive" : "Publik"}
                    </span>
                  </td>
                  <td className="py-3 pr-3 text-xs text-[var(--muted)]">
                    <div>{item.action}</div>
                    <div className="break-all">{item.actionHref}</div>
                  </td>
                  <td className="py-3 text-xs text-[var(--muted)]">
                    {item.desc}
                  </td>
                </tr>
              ))}
              {intensiveCatalog.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="py-8 text-center text-[var(--muted)]"
                  >
                    Tidak ada item katalog intensive.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
