import { canIssueCertificate } from "../domain/certificates";

export interface CertificateIssuanceStatePort {
  getIssuanceState(input: { classId: string; enrollmentId: string }): Promise<{
    progress: { graduationEligible: boolean } | null;
    existingCertificate: unknown | null;
  }>;
}

export interface CertificateIssuanceWritePort {
  persistIssuance(input: {
    classId: string;
    enrollmentId: string;
    issuedBy: string;
  }): Promise<unknown>;
}

export type IssueCertificateResult =
  | { ok: true; certificate: unknown; alreadyIssued?: boolean }
  | { ok: false; reason: "NOT_ELIGIBLE_FOR_GRADUATION" };

export async function issueCertificateForEnrollment(
  ports: CertificateIssuanceStatePort & CertificateIssuanceWritePort,
  input: { classId: string; enrollmentId: string; issuedBy: string },
): Promise<IssueCertificateResult> {
  const state = await ports.getIssuanceState({
    classId: input.classId,
    enrollmentId: input.enrollmentId,
  });

  if (!canIssueCertificate(state.progress)) {
    return { ok: false, reason: "NOT_ELIGIBLE_FOR_GRADUATION" };
  }
  if (state.existingCertificate) {
    return {
      ok: true,
      certificate: state.existingCertificate,
      alreadyIssued: true,
    };
  }

  const certificate = await ports.persistIssuance(input);
  return { ok: true, certificate };
}
