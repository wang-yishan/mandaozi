import { z } from "zod";

export const classLevelSchema = z.enum([
  "beginner",
  "elementary",
  "intermediate",
]);
export const classStatusSchema = z.enum([
  "draft",
  "upcoming",
  "active",
  "completed",
  "archived",
]);
export const editableClassStatusSchema = z.enum([
  "draft",
  "upcoming",
  "active",
  "completed",
]);
export const programDurationUnitSchema = z.enum(["months"]);
export const classStudentTypeSchema = z.enum([
  "user",
  "intensive_registration",
]);

const dateStringSchema = z
  .string()
  .trim()
  .min(1, "Date is required")
  .refine((v) => !Number.isNaN(new Date(v).getTime()), "Invalid date");

export const classStudentRefSchema = z
  .object({
    studentType: classStudentTypeSchema,
    userId: z.string().trim().min(1).nullable(),
    intensiveRegistrationId: z.string().trim().min(1).nullable(),
  })
  .superRefine((v, ctx) => {
    if (v.studentType === "user") {
      if (!v.userId) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["userId"],
          message: "userId is required for user student",
        });
      }
      if (v.intensiveRegistrationId) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["intensiveRegistrationId"],
          message: "intensiveRegistrationId must be empty for user student",
        });
      }
    }
    if (v.studentType === "intensive_registration") {
      if (!v.intensiveRegistrationId) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["intensiveRegistrationId"],
          message:
            "intensiveRegistrationId is required for intensive registration student",
        });
      }
      if (v.userId) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["userId"],
          message: "userId must be empty for intensive registration student",
        });
      }
    }
  });

export const classFormSchema = z
  .object({
    name: z.string().trim().min(1, "Class name is required").max(120),
    code: z
      .string()
      .trim()
      .min(1, "Class code is required")
      .max(40)
      .regex(/^[A-Za-z0-9_-]+$/, "Code may contain letters, numbers, _ or -"),
    programId: z.string().trim().min(1).nullable().optional().default(null),
    batchId: z.string().trim().min(1).nullable().optional().default(null),
    curriculumId: z.string().trim().min(1).nullable().optional().default(null),
    description: z.string().trim().max(5000).default(""),
    learningObjectives: z.string().trim().max(5000).default(""),
    programDurationValue: z.coerce
      .number()
      .int()
      .min(1, "Duration must be at least 1"),
    programDurationUnit: programDurationUnitSchema.default("months"),
    startDate: dateStringSchema,
    endDate: dateStringSchema,
    maxStudentCapacity: z.coerce
      .number()
      .int()
      .min(1, "Capacity must be at least 1"),
    level: classLevelSchema,
    status: editableClassStatusSchema,
    instructorIds: z.array(z.string().trim().min(1)).default([]),
    students: z.array(classStudentRefSchema).default([]),
  })
  .superRefine((v, ctx) => {
    const start = new Date(v.startDate).getTime();
    const end = new Date(v.endDate).getTime();
    if (!Number.isNaN(start) && !Number.isNaN(end) && end < start) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["endDate"],
        message: "End date must be on or after start date",
      });
    }
  });

export type ClassFormInput = z.infer<typeof classFormSchema>;
export type ClassStudentRefInput = z.infer<typeof classStudentRefSchema>;
