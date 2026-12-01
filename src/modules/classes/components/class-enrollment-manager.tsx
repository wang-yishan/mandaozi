"use client";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import {
  activateEnrollmentAction,
  backfillEnrollmentsAction,
  grantEnrollmentAccessAction,
  setEnrollmentStatusAction,
} from "@/modules/class-delivery/server/actions";

type Enrollment = {
  id: string;
  studentName: string;
  studentType: string;
  status: string;
  enrolledAt: string | Date;
  activatedAt: string | Date | null;
  accessGrantedAt: string | Date | null;
  completedAt: string | Date | null;
};
const fmt = (v: any) => {
  if (!v) return "—";
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? "—" : d.toLocaleDateString("id-ID");
};

export function ClassEnrollmentManager({
  classId: _classId,
  initial,
}: {
  classId: string;
  initial: Enrollment[];
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [items, setItems] = useState(initial);
  const [msg, setMsg] = useState<string | null>(null);

  function run(fn: () => Promise<any>) {
    setMsg(null);
    start(async () => {
      try {
        const r = await fn();
        if (r?.scanned !== undefined) {
          setMsg(`Backfill: scanned ${r.scanned}, inserted ${r.inserted}`);
          router.refresh();
          return;
        }
        setItems((prev) => prev.map((x) => (x.id === r.id ? r : x)));
        router.refresh();
      } catch (e) {
        setMsg(e instanceof Error ? e.message : "Failed");
      }
    });
  }

  return (
    <div className="space-y-4 rounded-[20px] border border-[var(--line)] bg-[var(--surface)] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-black text-[var(--ink)]">Enrollments</h2>
          <p className="text-sm text-[var(--muted)]">
            Activate, grant access, complete, or drop students.
          </p>
        </div>
        <button
          type="button"
          disabled={pending}
          onClick={() => run(() => backfillEnrollmentsAction())}
          className="h-10 rounded-xl border border-[var(--line)] px-3 text-sm font-bold disabled:opacity-50"
        >
          Backfill from class students
        </button>
      </div>
      {msg && (
        <div className="rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)]">
          {msg}
        </div>
      )}
      <div className="overflow-x-auto">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-[var(--bg)] text-[var(--muted)]">
            <tr>
              <th className="px-3 py-2">Student</th>
              <th className="px-3 py-2">Status</th>
              <th className="px-3 py-2">Activated</th>
              <th className="px-3 py-2">Access</th>
              <th className="px-3 py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((e) => (
              <tr key={e.id} className="border-t border-[var(--line)]">
                <td className="px-3 py-2">
                  <div className="font-semibold text-[var(--ink)]">
                    {e.studentName}
                  </div>
                  <div className="text-xs text-[var(--muted)]">
                    {e.studentType}
                  </div>
                </td>
                <td className="px-3 py-2 text-[var(--muted)]">{e.status}</td>
                <td className="px-3 py-2 text-[var(--muted)]">
                  {fmt(e.activatedAt)}
                </td>
                <td className="px-3 py-2 text-[var(--muted)]">
                  {fmt(e.accessGrantedAt)}
                </td>
                <td className="px-3 py-2">
                  <div className="flex flex-wrap gap-1">
                    <button
                      type="button"
                      disabled={pending}
                      onClick={() => run(() => activateEnrollmentAction(e.id))}
                      className="rounded-lg border border-[var(--line)] px-2 py-1 text-xs font-semibold disabled:opacity-50"
                    >
                      Activate
                    </button>
                    <button
                      type="button"
                      disabled={pending}
                      onClick={() =>
                        run(() => grantEnrollmentAccessAction(e.id))
                      }
                      className="rounded-lg border border-[var(--line)] px-2 py-1 text-xs font-semibold disabled:opacity-50"
                    >
                      Grant Access
                    </button>
                    <button
                      type="button"
                      disabled={pending}
                      onClick={() =>
                        run(() => setEnrollmentStatusAction(e.id, "completed"))
                      }
                      className="rounded-lg border border-[var(--line)] px-2 py-1 text-xs font-semibold disabled:opacity-50"
                    >
                      Complete
                    </button>
                    <button
                      type="button"
                      disabled={pending}
                      onClick={() =>
                        run(() => setEnrollmentStatusAction(e.id, "dropped"))
                      }
                      className="rounded-lg border border-amber-500/30 px-2 py-1 text-xs font-semibold text-amber-700 disabled:opacity-50 dark:text-amber-300"
                    >
                      Drop
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr>
                <td
                  colSpan={5}
                  className="px-3 py-8 text-center text-[var(--muted)]"
                >
                  No enrollments. Use backfill or add students in class edit.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
