import { ShieldCheck } from "lucide-react";
import {
  DEFAULT_FEATURE_ALLOWED,
  FEATURE_IDS,
  ROLE_FEATURE_OVERRIDES,
  getEffectiveFeatureAccess,
  type FeatureId,
} from "@/lib/rbac/features";
import { ROLES, type UserRole } from "@/lib/rbac/roles";

const ROLE_LABELS: Record<UserRole, string> = {
  user: "User",
  instructor: "Instructor",
  admin: "Admin",
  owner: "Owner",
};

const FEATURE_LABELS: Record<FeatureId, string> = {
  "roadmaps:builder": "Roadmaps Builder",
  "dictionary:manage": "Dictionary Management",
  "world:manage": "World Management",
  "class:manage": "Online Class Management",
  "quiz:manage": "Quiz Management",
  "notes:manage": "Notes Management",
};

function StatusBadge({ allowed }: { allowed: boolean }) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold ${
        allowed
          ? "bg-emerald-100 text-emerald-700"
          : "bg-rose-100 text-rose-700"
      }`}
    >
      {allowed ? "Allowed" : "Off"}
    </span>
  );
}

export default function AdminRbacPage() {
  const hasOverrides = Object.keys(ROLE_FEATURE_OVERRIDES).length > 0;

  return (
    <div className="min-w-0 max-w-full text-[var(--ink)]">
      <header className="mb-6">
        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--surface)] px-3 py-1 text-xs font-bold text-[var(--muted)]">
          <ShieldCheck size={14} className="text-[var(--primary)]" />
          RBAC
        </div>
        <h1 className="text-2xl font-black tracking-tight sm:text-3xl">
          Role &amp; Feature Access
        </h1>
        <p className="mt-1 max-w-3xl text-sm text-[var(--muted)]">
          Kontrol akses berbasis role. Saat ini semua fitur{" "}
          <span className="font-semibold text-[var(--ink)]">default allowed</span>{" "}
          untuk semua role. Halaman ini disiapkan sebagai tempat pengaturan
          on/off per role (toggle persistence menyusul).
        </p>
      </header>

      <section className="rounded-[24px] border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[var(--shadow-card)] sm:p-6">
        <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-black">Matriks Akses Fitur</h2>
            <p className="text-sm text-[var(--muted)]">
              Default: semua aktif. Override per role:{" "}
              {hasOverrides ? "ada" : "belum ada"}.
            </p>
          </div>
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800">
            Toggle on/off belum disimpan (scaffolding).
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--line)] text-[var(--muted)]">
                <th className="py-3 pr-4 font-semibold">Fitur</th>
                {ROLES.map((role) => (
                  <th key={role} className="py-3 pr-4 font-semibold">
                    {ROLE_LABELS[role]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {FEATURE_IDS.map((featureId) => (
                <tr
                  key={featureId}
                  className="border-b border-[var(--line)]/60 last:border-0"
                >
                  <td className="py-3 pr-4">
                    <div className="font-semibold text-[var(--ink)]">
                      {FEATURE_LABELS[featureId]}
                    </div>
                    <div className="text-xs text-[var(--muted)]">{featureId}</div>
                  </td>
                  {ROLES.map((role) => {
                    const allowed = getEffectiveFeatureAccess(role)[featureId];
                    return (
                      <td key={role} className="py-3 pr-4">
                        <StatusBadge allowed={allowed} />
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-6 rounded-[24px] border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[var(--shadow-card)] sm:p-6">
        <h2 className="text-lg font-black">Catatan</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-[var(--muted)]">
          <li>
            Role yang didukung: <span className="font-semibold text-[var(--ink)]">user, instructor, admin, owner</span>.
          </li>
          <li>
            Legacy admin (world management, online class management, roadmaps builder, dictionary management) tetap memakai guard admin lama.
          </li>
          <li>
            Kebijakan default saat ini: <span className="font-semibold text-[var(--ink)]">allow all</span>. Restriksi per role bisa ditambahkan nanti lewat override.
          </li>
          <li>
            Default map: {Object.entries(DEFAULT_FEATURE_ALLOWED)
              .filter(([, v]) => v)
              .length}
            /{FEATURE_IDS.length} fitur aktif.
          </li>
        </ul>
      </section>
    </div>
  );
}
