import { describe, expect, it } from "bun:test";
import { createMaterialFromUpload } from "./create-material";

describe("createMaterialFromUpload", () => {
  it("rejects when user cannot manage materials", async () => {
    const result = await createMaterialFromUpload(
      {
        async canManage() {
          return false;
        },
        async upload() {
          return { fileUrl: "x", storageKey: "k" };
        },
        async createMaterial() {
          return { id: "m1" };
        },
      },
      {
        userId: "u1",
        role: "student",
        classId: "c1",
        title: "T",
        materialType: "file",
        publish: false,
        fileUrl: "https://x",
        hasFile: false,
      },
    );
    expect(result).toEqual({ ok: false, reason: "FORBIDDEN" });
  });

  it("uploads file and creates material", async () => {
    const calls: unknown[] = [];
    const result = await createMaterialFromUpload(
      {
        async canManage() {
          return true;
        },
        async upload() {
          return { fileUrl: "https://uploaded", storageKey: "sk1" };
        },
        async createMaterial(input) {
          calls.push(input);
          return { id: "m1" };
        },
      },
      {
        userId: "u1",
        role: "admin",
        classId: "c1",
        title: "Slides",
        lessonId: "l1",
        materialType: "file",
        publish: true,
        file: { name: "a.pdf" },
        hasFile: true,
      },
    );
    expect(result).toEqual({ ok: true, value: { id: "m1" } });
    expect(calls[0]).toMatchObject({
      fileUrl: "https://uploaded",
      storageKey: "sk1",
      status: "published",
      uploadedBy: "u1",
    });
  });
});
