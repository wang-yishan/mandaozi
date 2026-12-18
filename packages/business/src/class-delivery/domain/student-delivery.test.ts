import { describe, expect, it } from "bun:test";
import {
  buildStudentClassDeliveryView,
  findEnrollmentCertificate,
  findOpenClassAssessment,
} from "./student-delivery";

describe("findEnrollmentCertificate", () => {
  it("returns matching certificate for enrollment", () => {
    const certs = [{ enrollmentId: "e1", certificateNumber: "C1" }];
    expect(
      findEnrollmentCertificate(certs, { id: "e1" })?.certificateNumber,
    ).toBe("C1");
    expect(findEnrollmentCertificate(certs, { id: "e2" })).toBeNull();
    expect(findEnrollmentCertificate(certs, null)).toBeNull();
  });
});

describe("findOpenClassAssessment", () => {
  it("finds assessment by id and class", () => {
    const items = [
      { id: "a1", classId: "c1", status: "published" },
      { id: "a2", classId: "c2", status: "published" },
    ];
    expect(
      findOpenClassAssessment(items, { assessmentId: "a1", classId: "c1" })?.id,
    ).toBe("a1");
    expect(
      findOpenClassAssessment(items, { assessmentId: "a1", classId: "c2" }),
    ).toBeNull();
  });
});

describe("buildStudentClassDeliveryView", () => {
  it("filters published content and selects enrollment certificate", () => {
    const view = buildStudentClassDeliveryView({
      classDetail: { id: "c1" },
      enrollment: { id: "e1" },
      progress: { percent: 50 },
      certificates: [
        { enrollmentId: "e2", no: "x" },
        { enrollmentId: "e1", no: "ok" },
      ],
      sessions: [{ id: "s1" }],
      materials: [{ id: "m1" }],
      assignments: [
        { id: "as1", status: "draft" },
        { id: "as2", status: "published" },
      ],
      assessments: [
        { id: "t1", status: "draft" },
        { id: "t2", status: "published" },
      ],
      assessmentResults: [{ id: "r1" }],
    });

    expect(view.certificate).toEqual({ enrollmentId: "e1", no: "ok" });
    expect(view.assignments.map((a) => a.id)).toEqual(["as2"]);
    expect(view.assessments.map((a) => a.id)).toEqual(["t2"]);
    expect(view.sessions).toHaveLength(1);
  });
});
