import { PageSkeleton } from "@/components/shared/page-skeleton";
import { Suspense } from "react";
import { headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getClassDetailForAdmin } from "@/db/repositories/classes.repo";
import { getActiveEnrollmentForUserClass } from "@/db/repositories/enrollments.repo";
import { listCertificatesByClass } from "@/db/repositories/progress.repo";
import { auth } from "@/features/auth/server/config";
import { requireActiveEnrollmentAccess } from "@/modules/class-delivery/server/access";

export default function Page(props: {
  params: Promise<{ classId: string }>;
}) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <PageContent {...props} />
    </Suspense>
  );
}

async function PageContent({
  params,
}: {
  params: Promise<{ classId: string }>;
}) {
  const { classId } = await params;
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user?.id)
    return <div className="p-6 text-sm text-red-600">UNAUTHORIZED</div>;
  try {
    await requireActiveEnrollmentAccess(session.user.id, classId);
  } catch {
    return (
      <div className="p-6 text-sm text-red-600">
        ACCESS_DENIED: active enrollment required
      </div>
    );
  }
  const [cls, enrollment, certs] = await Promise.all([
    getClassDetailForAdmin(classId),
    getActiveEnrollmentForUserClass(session.user.id, classId),
    listCertificatesByClass(classId),
  ]);
  if (!cls) notFound();
  const cert = (certs as any[]).find((c) => c.enrollmentId === enrollment?.id);
  if (!cert) {
    return (
      <div className="space-y-4 p-6">
        <Link
          href={`/dashboard/my-classes/${classId}`}
          className="text-sm font-bold text-[var(--primary)] underline"
        >
          Back
        </Link>
        <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-6 text-sm text-[var(--muted)]">
          No certificate issued yet.
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 p-6">
      <div className="flex items-center justify-between gap-3 print:hidden">
        <Link
          href={`/dashboard/my-classes/${classId}`}
          className="text-sm font-bold text-[var(--primary)] underline"
        >
          Back
        </Link>
        <a
          href={`/api/my-classes/${classId}/certificate`}
          className="rounded-xl border border-[var(--line)] px-4 py-2 text-sm font-bold"
        >
          Download HTML
        </a>
      </div>
      <div className="mx-auto max-w-3xl rounded-[24px] border border-[var(--line)] bg-white p-10 text-center text-black shadow-sm print:shadow-none">
        <p className="text-xs font-bold uppercase tracking-[0.3em] text-gray-500">
          Certificate of Completion
        </p>
        <h1 className="mt-6 text-4xl font-black">
          {enrollment?.studentName ?? "Student"}
        </h1>
        <p className="mt-4 text-base text-gray-700">
          has successfully completed
        </p>
        <p className="mt-2 text-2xl font-bold">{cls.name}</p>
        <p className="mt-2 text-sm text-gray-500">
          {cls.code} · {cls.level}
        </p>
        <div className="mt-8 grid gap-2 text-sm text-gray-600">
          <div>
            Certificate No:{" "}
            <span className="font-semibold text-black">
              {cert.certificateNumber}
            </span>
          </div>
          <div>
            Issued:{" "}
            <span className="font-semibold text-black">
              {new Date(cert.issuedAt).toLocaleDateString("id-ID")}
            </span>
          </div>
          <div>
            Status:{" "}
            <span className="font-semibold text-black">{cert.status}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
