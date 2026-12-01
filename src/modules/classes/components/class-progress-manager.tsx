"use client";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import {
  issueCertificateAction,
  upsertGraduationRequirementsAction,
} from "@/modules/class-delivery/server/actions";

type ProgressRow = {
  enrollment: { id: string; studentName: string; status: string };
  progress: {
    attendanceRate: number;
    assignmentCompletionRate: number;
    assessmentScore: number;
    overallProgress: number;
    graduationEligible: boolean;
  };
};
type Cert = {
  id: string;
  enrollmentId: string;
  certificateNumber: string;
  issuedAt: string | Date;
  status: string;
};
type Req = {
  minAttendanceRate: number;
  minAssignmentCompletion: number;
  minAssessmentScore: number;
  requireInstructorApproval: boolean;
} | null;
const inputCls =
  "w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2.5 text-sm text-[var(--ink)] outline-none focus:border-[var(--primary)]";

export function ClassProgressManager({
  classId,
  initialReq,
  initialRows,
  initialCerts,
}: {
  classId: string;
  initialReq: Req;
  initialRows: ProgressRow[];
  initialCerts: Cert[];
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [rows, setRows] = useState(initialRows);
  const [certs, setCerts] = useState(initialCerts);
  const [req, setReq] = useState({
    minAttendanceRate: initialReq?.minAttendanceRate ?? 80,
    minAssignmentCompletion: initialReq?.minAssignmentCompletion ?? 80,
    minAssessmentScore: initialReq?.minAssessmentScore ?? 70,
    requireInstructorApproval: initialReq?.requireInstructorApproval ?? true,
  });
  const [msg, setMsg] = useState<string | null>(null);

  function saveReq() {
    setMsg(null);
    start(async () => {
      try {
        await upsertGraduationRequirementsAction({ classId, ...req });
        setMsg("Requirements saved");
        router.refresh();
      } catch (e) {
        setMsg(e instanceof Error ? e.message : "Failed");
      }
    });
  }
  function issue(enrollmentId: string) {
    setMsg(null);
    start(async () => {
      try {
        const c = await issueCertificateAction(classId, enrollmentId);
        setCerts((p) =>
          p.some((x) => x.id === (c as any).id) ? p : [c as any, ...p],
        );
        setRows((p) =>
          p.map((r) =>
            r.enrollment.id === enrollmentId
              ? { ...r, enrollment: { ...r.enrollment, status: "completed" } }
              : r,
          ),
        );
        router.refresh();
      } catch (e) {
        setMsg(e instanceof Error ? e.message : "Failed");
      }
    });
  }

  return (
    <div className="space-y-4 rounded-[20px] border border-[var(--line)] bg-[var(--surface)] p-4">
      <div>
        <h2 className="text-lg font-black text-[var(--ink)]">
          Progress, Graduation & Certificates
        </h2>
        <p className="text-sm text-[var(--muted)]">
          Track eligibility and issue certificates.
        </p>
      </div>
      {msg && (
        <div className="rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--ink)]">
          {msg}
        </div>
      )}
      <div className="grid gap-3 rounded-xl border border-[var(--line)] p-3 sm:grid-cols-4">
        <label className="text-sm">
          <span className="font-semibold text-[var(--ink)]">
            Min Attendance %
          </span>
          <input
            className={inputCls}
            type="number"
            value={req.minAttendanceRate}
            onChange={(e) =>
              setReq({ ...req, minAttendanceRate: Number(e.target.value) })
            }
          />
        </label>
        <label className="text-sm">
          <span className="font-semibold text-[var(--ink)]">
            Min Assignment %
          </span>
          <input
            className={inputCls}
            type="number"
            value={req.minAssignmentCompletion}
            onChange={(e) =>
              setReq({
                ...req,
                minAssignmentCompletion: Number(e.target.value),
              })
            }
          />
        </label>
        <label className="text-sm">
          <span className="font-semibold text-[var(--ink)]">
            Min Assessment %
          </span>
          <input
            className={inputCls}
            type="number"
            value={req.minAssessmentScore}
            onChange={(e) =>
              setReq({ ...req, minAssessmentScore: Number(e.target.value) })
            }
          />
        </label>
        <div className="flex items-end">
          <button
            type="button"
            disabled={pending}
            onClick={saveReq}
            className="h-11 w-full rounded-xl bg-[var(--primary)] px-4 text-sm font-bold text-white disabled:opacity-50"
          >
            Save Rules
          </button>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-[var(--bg)] text-[var(--muted)]">
            <tr>
              <th className="px-3 py-2">Student</th>
              <th className="px-3 py-2">Attendance</th>
              <th className="px-3 py-2">Assignments</th>
              <th className="px-3 py-2">Assessment</th>
              <th className="px-3 py-2">Overall</th>
              <th className="px-3 py-2">Eligible</th>
              <th className="px-3 py-2">Action</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr
                key={r.enrollment.id}
                className="border-t border-[var(--line)]"
              >
                <td className="px-3 py-2 font-semibold text-[var(--ink)]">
                  {r.enrollment.studentName}
                </td>
                <td className="px-3 py-2 text-[var(--muted)]">
                  {r.progress.attendanceRate}%
                </td>
                <td className="px-3 py-2 text-[var(--muted)]">
                  {r.progress.assignmentCompletionRate}%
                </td>
                <td className="px-3 py-2 text-[var(--muted)]">
                  {r.progress.assessmentScore}%
                </td>
                <td className="px-3 py-2 text-[var(--muted)]">
                  {r.progress.overallProgress}%
                </td>
                <td className="px-3 py-2 text-[var(--muted)]">
                  {r.progress.graduationEligible ? "Yes" : "No"}
                </td>
                <td className="px-3 py-2">
                  <button
                    type="button"
                    disabled={pending || !r.progress.graduationEligible}
                    onClick={() => issue(r.enrollment.id)}
                    className="rounded-lg border border-[var(--line)] px-2 py-1 text-xs font-semibold disabled:opacity-50"
                  >
                    Issue Certificate
                  </button>
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td
                  colSpan={7}
                  className="px-3 py-8 text-center text-[var(--muted)]"
                >
                  No enrollments.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="rounded-xl border border-[var(--line)] p-3">
        <h3 className="font-bold text-[var(--ink)]">Certificates</h3>
        <div className="mt-2 space-y-1">
          {certs.map((c) => (
            <div key={c.id} className="text-sm text-[var(--ink)]">
              {c.certificateNumber} · {c.status}
            </div>
          ))}
          {certs.length === 0 && (
            <p className="text-sm text-[var(--muted)]">
              No certificates issued.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
