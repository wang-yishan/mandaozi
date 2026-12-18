import { describe, expect, it } from "bun:test";
import {
  buildCertificateNumber,
  buildCertificateRow,
  buildClassCompletionRow,
  buildEnrollmentCompletionPatch,
  canIssueCertificate,
} from "./certificates";

describe("class-delivery certificates domain", () => {
  it("checks graduation eligibility", () => {
    expect(canIssueCertificate(null)).toBe(false);
    expect(canIssueCertificate({ graduationEligible: false })).toBe(false);
    expect(canIssueCertificate({ graduationEligible: true })).toBe(true);
  });

  it("builds certificate number", () => {
    expect(buildCertificateNumber(1700000000000, "ab12cd")).toBe(
      "CERT-1700000000000-AB12CD",
    );
  });
});

describe("certificate row builders", () => {
  const now = new Date("2026-01-01T00:00:00Z");
  it("builds certificate row", () => {
    const row = buildCertificateRow({
      id: "cert1",
      enrollmentId: "e1",
      classId: "c1",
      issuedBy: "admin1",
      now,
      certificateNumber: "CERT-1-ABC",
    });
    expect(row.status).toBe("issued");
    expect(row.certificateNumber).toBe("CERT-1-ABC");
  });

  it("builds completion row and enrollment patch", () => {
    expect(
      buildClassCompletionRow({
        id: "comp1",
        classId: "c1",
        enrollmentId: "e1",
        completedBy: "admin1",
        now,
      }).status,
    ).toBe("completed");
    expect(buildEnrollmentCompletionPatch({ now })).toEqual({
      status: "completed",
      completedAt: now,
      updatedAt: now,
    });
  });
});
