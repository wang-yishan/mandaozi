import { describe, expect, it } from "bun:test";
import {
  buildMaterialCreateCommand,
  buildMaterialRow,
  buildMaterialStatusPatch,
} from "./materials";

describe("buildMaterialCreateCommand", () => {
  it("builds published material command", () => {
    expect(
      buildMaterialCreateCommand({
        classId: "c1",
        lessonId: "l1",
        uploadedBy: "u1",
        title: "Slides",
        fileUrl: "https://x.test/a.pdf",
        storageKey: "k1",
        materialType: "file",
        publish: true,
      }),
    ).toEqual({
      classId: "c1",
      lessonId: "l1",
      uploadedBy: "u1",
      title: "Slides",
      fileUrl: "https://x.test/a.pdf",
      storageKey: "k1",
      materialType: "file",
      status: "published",
    });
  });

  it("defaults optional fields and draft status", () => {
    const cmd = buildMaterialCreateCommand({
      classId: "c1",
      uploadedBy: "u1",
      title: "Link",
      fileUrl: "https://x.test",
      materialType: "link",
      publish: false,
    });
    expect(cmd.lessonId).toBeNull();
    expect(cmd.storageKey).toBeNull();
    expect(cmd.status).toBe("draft");
  });
});

describe("material row builders", () => {
  const now = new Date("2026-01-01T00:00:00Z");
  it("builds row and sets publishedAt when published", () => {
    const row = buildMaterialRow({
      id: "m1",
      classId: "c1",
      uploadedBy: "u1",
      title: "  Slides  ",
      fileUrl: "https://x",
      status: "published",
      now,
    });
    expect(row.title).toBe("Slides");
    expect(row.publishedAt).toEqual(now);
  });

  it("builds status patch", () => {
    expect(buildMaterialStatusPatch({ status: "archived", now })).toEqual({
      status: "archived",
      publishedAt: null,
      updatedAt: now,
    });
  });
});
