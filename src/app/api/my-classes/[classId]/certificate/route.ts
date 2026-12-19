import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { getClassDetailForAdmin } from "@/db/repositories/classes.repo";
import { getActiveEnrollmentForUserClass } from "@/db/repositories/enrollments.repo";
import { listCertificatesByClass } from "@/db/repositories/progress.repo";
import { auth } from "@/features/auth/server/config";
import { requireActiveEnrollmentAccess } from "@/features/class-delivery/server/access";
import { toIntlLocale } from "@/i18n/formatters";
import type { AppLocale } from "@/i18n/routing";

export async function GET(
  req: Request,
  ctx: { params: Promise<{ classId: string }> },
) {
  const { classId } = await ctx.params;
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user?.id)
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  try {
    await requireActiveEnrollmentAccess(session.user.id, classId);
  } catch {
    return NextResponse.json({ error: "ACCESS_DENIED" }, { status: 403 });
  }
  const [cls, enrollment, certs] = await Promise.all([
    getClassDetailForAdmin(classId),
    getActiveEnrollmentForUserClass(session.user.id, classId),
    listCertificatesByClass(classId),
  ]);
  const cert = (certs as any[]).find((c) => c.enrollmentId === enrollment?.id);
  if (!cls || !cert)
    return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
  const locale: AppLocale = (req.headers.get("accept-language") ?? "")
    .toLowerCase()
    .startsWith("en")
    ? "en"
    : "id";
  const html = `<!doctype html><html><head><meta charset="utf-8"><title>Certificate ${cert.certificateNumber}</title></head><body style="font-family:Arial,sans-serif;padding:40px;text-align:center;color:#111"><div style="max-width:800px;margin:0 auto;border:2px solid #ddd;padding:48px;border-radius:24px"><p style="letter-spacing:.3em;text-transform:uppercase;color:#666;font-size:12px;font-weight:700">Certificate of Completion</p><h1 style="font-size:48px;margin:24px 0 8px">${enrollment?.studentName ?? "Student"}</h1><p style="color:#555">has successfully completed</p><p style="font-size:28px;font-weight:700;margin:8px 0">${cls.name}</p><p style="color:#666">${cls.code} · ${cls.level}</p><div style="margin-top:32px;color:#555;font-size:14px"><div>Certificate No: <b style="color:#111">${cert.certificateNumber}</b></div><div>Issued: <b style="color:#111">${new Date(cert.issuedAt).toLocaleDateString(toIntlLocale(locale), { day: "numeric", month: "long", year: "numeric" })}</b></div><div>Status: <b style="color:#111">${cert.status}</b></div></div></div></body></html>`;
  return new NextResponse(html, {
    headers: {
      "content-type": "text/html; charset=utf-8",
      "content-disposition": `attachment; filename="certificate-${cert.certificateNumber}.html"`,
    },
  });
}
