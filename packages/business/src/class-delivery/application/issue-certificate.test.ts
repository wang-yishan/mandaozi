import { describe, expect, it } from "bun:test";
import { issueCertificateForEnrollment } from "./issue-certificate";

describe("issueCertificateForEnrollment", () => {
  it("rejects when not eligible", async () => {
    const result = await issueCertificateForEnrollment(
      {
        async getIssuanceState() {
          return {
            progress: { graduationEligible: false },
            existingCertificate: null,
          };
        },
        async persistIssuance() {
          throw new Error("should not persist");
        },
      },
      { classId: "c1", enrollmentId: "e1", issuedBy: "admin1" },
    );
    expect(result).toEqual({
      ok: false,
      reason: "NOT_ELIGIBLE_FOR_GRADUATION",
    });
  });

  it("returns existing certificate", async () => {
    const existing = { id: "cert1" };
    const result = await issueCertificateForEnrollment(
      {
        async getIssuanceState() {
          return {
            progress: { graduationEligible: true },
            existingCertificate: existing,
          };
        },
        async persistIssuance() {
          throw new Error("should not persist");
        },
      },
      { classId: "c1", enrollmentId: "e1", issuedBy: "admin1" },
    );
    expect(result).toEqual({
      ok: true,
      certificate: existing,
      alreadyIssued: true,
    });
  });

  it("persists issuance when eligible and no existing cert", async () => {
    const result = await issueCertificateForEnrollment(
      {
        async getIssuanceState() {
          return {
            progress: { graduationEligible: true },
            existingCertificate: null,
          };
        },
        async persistIssuance(input) {
          return { id: "cert-new", ...input };
        },
      },
      { classId: "c1", enrollmentId: "e1", issuedBy: "admin1" },
    );
    expect(result.ok).toBe(true);
    if (result.ok) expect((result.certificate as any).id).toBe("cert-new");
  });
});
