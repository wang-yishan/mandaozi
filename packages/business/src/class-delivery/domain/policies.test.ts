import { describe, expect, it } from "bun:test";
import {
  canSubmitAssessment,
  filterPublished,
  isPublished,
  materialStatusFromPublishFlag,
} from "./policies";

describe("class-delivery content policies", () => {
  it("detects published content", () => {
    expect(isPublished({ status: "published" })).toBe(true);
    expect(isPublished({ status: "draft" })).toBe(false);
  });

  it("filters only published items", () => {
    const items = [
      { id: "a", status: "draft" },
      { id: "b", status: "published" },
    ];
    expect(filterPublished(items).map((i) => i.id)).toEqual(["b"]);
  });

  it("allows assessment submission only when published", () => {
    expect(canSubmitAssessment({ status: "published" })).toBe(true);
    expect(canSubmitAssessment({ status: "closed" })).toBe(false);
  });

  it("maps publish flag to material status", () => {
    expect(materialStatusFromPublishFlag(true)).toBe("published");
    expect(materialStatusFromPublishFlag(false)).toBe("draft");
  });
});
