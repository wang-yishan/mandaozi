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

export type ClassFormMessages = {
  dateRequired: string;
  invalidDate: string;
  classNameRequired: string;
  classCodeRequired: string;
  classCodeInvalid: string;
  durationMin: string;
  capacityMin: string;
  endDateAfterStart: string;
  userIdRequired: string;
  intensiveIdEmptyForUser: string;
  intensiveIdRequired: string;
  userIdEmptyForIntensive: string;
};

export const defaultClassFormMessages: ClassFormMessages = {
  dateRequired: "Date is required",
  invalidDate: "Invalid date",
  classNameRequired: "Class name is required",
  classCodeRequired: "Class code is required",
  classCodeInvalid: "Code may contain letters, numbers, _ or -",
  durationMin: "Duration must be at least 1",
  capacityMin: "Capacity must be at least 1",
  endDateAfterStart: "End date must be on or after start date",
  userIdRequired: "userId is required for user student",
  intensiveIdEmptyForUser: "intensiveRegistrationId must be empty for user student",
  intensiveIdRequired:
    "intensiveRegistrationId is required for intensive registration student",
  userIdEmptyForIntensive: "userId must be empty for intensive registration student",
};

export function createClassFormSchema(
  messages: ClassFormMessages = defaultClassFormMessages,
) {
  const dateStringSchema = z
    .string()
    .trim()
    .min(1, messages.dateRequired)
    .refine((v) => !Number.isNaN(new Date(v).getTime()), messages.invalidDate);

  const classStudentRefSchema = z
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
            message: messages.userIdRequired,
          });
        }
        if (v.intensiveRegistrationId) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["intensiveRegistrationId"],
            message: messages.intensiveIdEmptyForUser,
          });
        }
      }
      if (v.studentType === "intensive_registration") {
        if (!v.intensiveRegistrationId) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["intensiveRegistrationId"],
            message: messages.intensiveIdRequired,
          });
        }
        if (v.userId) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["userId"],
            message: messages.userIdEmptyForIntensive,
          });
        }
      }
    });

  return z
    .object({
      name: z.string().trim().min(1, messages.classNameRequired).max(120),
      code: z
        .string()
        .trim()
        .min(1, messages.classCodeRequired)
        .max(40)
        .regex(/^[A-Za-z0-9_-]+$/, messages.classCodeInvalid),
      programId: z.string().trim().min(1).nullable().optional().default(null),
      batchId: z.string().trim().min(1).nullable().optional().default(null),
      curriculumId: z.string().trim().min(1).nullable().optional().default(null),
      description: z.string().trim().max(5000).default(""),
      learningObjectives: z.string().trim().max(5000).default(""),
      programDurationValue: z.coerce.number().int().min(1, messages.durationMin),
      programDurationUnit: programDurationUnitSchema.default("months"),
      startDate: dateStringSchema,
      endDate: dateStringSchema,
      maxStudentCapacity: z.coerce.number().int().min(1, messages.capacityMin),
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
          message: messages.endDateAfterStart,
        });
      }
    });
}

export const classStudentRefSchema = z
  .object({
    studentType: classStudentTypeSchema,
    userId: z.string().trim().min(1).nullable(),
    intensiveRegistrationId: z.string().trim().min(1).nullable(),
  })
  .superRefine((v, ctx) => {
    const messages = defaultClassFormMessages;
    if (v.studentType === "user") {
      if (!v.userId) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["userId"], message: messages.userIdRequired });
      if (v.intensiveRegistrationId) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["intensiveRegistrationId"], message: messages.intensiveIdEmptyForUser });
    }
    if (v.studentType === "intensive_registration") {
      if (!v.intensiveRegistrationId) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["intensiveRegistrationId"], message: messages.intensiveIdRequired });
      if (v.userId) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["userId"], message: messages.userIdEmptyForIntensive });
    }
  });

export const classFormSchema = createClassFormSchema();

export type ClassFormInput = z.infer<typeof classFormSchema>;
export type ClassStudentRefInput = z.infer<typeof classStudentRefSchema>;
