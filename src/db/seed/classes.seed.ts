import { db } from "../index";
import { classes } from "../schema";

export async function seedClasses() {
  const now = new Date();
  const day = 24 * 60 * 60 * 1000;
  const base = new Date("2026-01-05T00:00:00.000Z").getTime();

  const rows = [
    {
      id: "class-seed-1",
      name: "Mandarin Foundations A1",
      code: "CLS-A1-001",
      programId: null,
      batchId: null,
      curriculumId: null,
      description: "Introductory Mandarin class focused on pinyin, tones, and daily conversation.",
      learningObjectives: "Master pinyin and tones; introduce yourself; handle basic daily greetings and numbers.",
      programDurationValue: 3,
      programDurationUnit: "months",
      startDate: new Date(base),
      endDate: new Date(base + 90 * day),
      maxStudentCapacity: 20,
      level: "beginner",
      status: "active",
      createdByAdminId: "admin-owner-default",
      updatedByAdminId: "admin-owner-default",
      archivedAt: null,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "class-seed-2",
      name: "Mandarin Elementary A2",
      code: "CLS-A2-001",
      programId: null,
      batchId: null,
      curriculumId: null,
      description: "Elementary Mandarin class building vocabulary and sentence patterns for everyday topics.",
      learningObjectives: "Expand core vocabulary; form simple sentences; discuss routines, family, and shopping.",
      programDurationValue: 3,
      programDurationUnit: "months",
      startDate: new Date(base + 7 * day),
      endDate: new Date(base + 97 * day),
      maxStudentCapacity: 18,
      level: "elementary",
      status: "upcoming",
      createdByAdminId: "admin-owner-default",
      updatedByAdminId: "admin-owner-default",
      archivedAt: null,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "class-seed-3",
      name: "Mandarin Intermediate B1",
      code: "CLS-B1-001",
      programId: null,
      batchId: null,
      curriculumId: null,
      description: "Intermediate Mandarin class for confident conversation and practical reading/writing.",
      learningObjectives: "Hold longer conversations; read short texts; write structured paragraphs on familiar topics.",
      programDurationValue: 4,
      programDurationUnit: "months",
      startDate: new Date(base + 14 * day),
      endDate: new Date(base + 134 * day),
      maxStudentCapacity: 15,
      level: "intermediate",
      status: "draft",
      createdByAdminId: "admin-owner-default",
      updatedByAdminId: "admin-owner-default",
      archivedAt: null,
      createdAt: now,
      updatedAt: now,
    },
  ] as const;

  for (const row of rows) {
    await db.insert(classes)
      .values(row)
      .onConflictDoUpdate({
        target: classes.id,
        set: {
          name: row.name,
          code: row.code,
          programId: row.programId,
          batchId: row.batchId,
          curriculumId: row.curriculumId,
          description: row.description,
          learningObjectives: row.learningObjectives,
          programDurationValue: row.programDurationValue,
          programDurationUnit: row.programDurationUnit,
          startDate: row.startDate,
          endDate: row.endDate,
          maxStudentCapacity: row.maxStudentCapacity,
          level: row.level,
          status: row.status,
          createdByAdminId: row.createdByAdminId,
          updatedByAdminId: row.updatedByAdminId,
          archivedAt: row.archivedAt,
          updatedAt: row.updatedAt,
        },
      })
      .run();
  }

  return { classes: rows.length };
}
