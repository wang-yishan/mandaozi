import { z } from "zod";
import { ENROLLMENT_STATUSES } from "./lifecycle";

export const enrollmentStatusSchema = z.enum(ENROLLMENT_STATUSES);
export type EnrollmentStatusSchema = z.infer<typeof enrollmentStatusSchema>;

export const materialStatusSchema = z.enum(["draft", "published", "archived"]);
export type MaterialStatus = z.infer<typeof materialStatusSchema>;

export const assignmentStatusSchema = z.enum(["draft", "published", "closed"]);
export type AssignmentStatus = z.infer<typeof assignmentStatusSchema>;

export const attendanceStatusSchema = z.enum([
  "present",
  "late",
  "absent",
  "excused",
]);
export type AttendanceStatusSchema = z.infer<typeof attendanceStatusSchema>;

export const attendanceMarkSchema = z.object({
  sessionId: z.string().min(1),
  enrollmentId: z.string().min(1),
  status: attendanceStatusSchema,
  notes: z.string().optional(),
});
export type AttendanceMarkInput = z.infer<typeof attendanceMarkSchema>;

export const enrollmentCreateSchema = z.object({
  classId: z.string().min(1),
  studentType: z.enum(["user", "intensive_registration"]),
  userId: z.string().nullable().optional(),
  intensiveRegistrationId: z.string().nullable().optional(),
  studentName: z.string().min(1),
  studentPhone: z.string().nullable().optional(),
  studentEmail: z.string().nullable().optional(),
  status: enrollmentStatusSchema.optional(),
});
export type EnrollmentCreateInput = z.infer<typeof enrollmentCreateSchema>;

export const classAssessmentCreateSchema = z.object({
  classId: z.string().min(1),
  title: z.string().min(1),
  type: z.string().optional(),
  maxScore: z.coerce.number().int().optional(),
  weight: z.coerce.number().int().optional(),
  status: z.string().optional(),
});
export type ClassAssessmentCreateInput = z.infer<
  typeof classAssessmentCreateSchema
>;

export const assessmentResultRecordSchema = z.object({
  assessmentId: z.string().min(1),
  enrollmentId: z.string().min(1),
  score: z.coerce.number().int(),
  passed: z.coerce.boolean(),
  notes: z.string().nullable().optional(),
  classId: z.string().min(1),
});
export type AssessmentResultRecordInput = z.infer<
  typeof assessmentResultRecordSchema
>;

export const classScheduleCreateSchema = z.object({
  classId: z.string().min(1),
  title: z.string().min(1),
  dayOfWeek: z.coerce.number().int().min(0).max(6).nullable().optional(),
  startTime: z.string().nullable().optional(),
  endTime: z.string().nullable().optional(),
  timezone: z.string().optional(),
  meetingUrl: z.string().nullable().optional(),
});
export type ClassScheduleCreateInput = z.infer<
  typeof classScheduleCreateSchema
>;

export const classSessionCreateSchema = z.object({
  classId: z.string().min(1),
  scheduleId: z.string().nullable().optional(),
  title: z.string().min(1),
  startsAt: z.string().min(1),
  endsAt: z.string().min(1),
  meetingUrl: z.string().nullable().optional(),
  status: z.string().optional(),
  notes: z.string().optional(),
});
export type ClassSessionCreateInput = z.infer<typeof classSessionCreateSchema>;

export const graduationRequirementsSchema = z.object({
  classId: z.string().min(1),
  minAttendanceRate: z.coerce.number().int().min(0).max(100),
  minAssignmentCompletion: z.coerce.number().int().min(0).max(100),
  minAssessmentScore: z.coerce.number().int().min(0).max(100),
  requireInstructorApproval: z.coerce.boolean(),
});
export type GraduationRequirementsInput = z.infer<
  typeof graduationRequirementsSchema
>;

export const assignmentCreateSchema = z.object({
  classId: z.string().min(1),
  lessonId: z.string().nullable().optional(),
  sessionId: z.string().nullable().optional(),
  title: z.string().min(1),
  instructions: z.string().optional(),
  dueAt: z.string().nullable().optional(),
  maxScore: z.coerce.number().int().nullable().optional(),
  status: assignmentStatusSchema.optional(),
});
export type AssignmentCreateInput = z.infer<typeof assignmentCreateSchema>;

export const submissionReviewSchema = z.object({
  submissionId: z.string().min(1),
  score: z.coerce.number().int().nullable().optional(),
  feedback: z.string().nullable().optional(),
  status: z.enum(["reviewed", "returned"]).optional(),
  classId: z.string().min(1),
});
export type SubmissionReviewInput = z.infer<typeof submissionReviewSchema>;

export const assignmentSubmissionSchema = z.object({
  assignmentId: z.string().min(1),
  content: z.string().nullable().optional(),
  fileUrl: z.string().nullable().optional(),
});
export type AssignmentSubmissionInput = z.infer<
  typeof assignmentSubmissionSchema
>;

export const programSchema = z.object({
  name: z.string().trim().min(1),
  code: z.string().trim().min(1),
  description: z.string().trim().optional(),
  status: z.string().trim().optional(),
});
export type ProgramInput = z.infer<typeof programSchema>;

export const batchSchema = z.object({
  programId: z.string().trim().min(1),
  name: z.string().trim().min(1),
  code: z.string().trim().min(1),
  batchNumber: z.coerce.number().int().nullable().optional(),
  startDate: z.string().nullable().optional(),
  endDate: z.string().nullable().optional(),
  capacity: z.coerce.number().int().nullable().optional(),
  status: z.string().trim().optional(),
});
export type BatchInput = z.infer<typeof batchSchema>;

export const curriculumSchema = z.object({
  name: z.string().trim().min(1),
  description: z.string().trim().optional(),
  content: z.string().optional(),
  contentFormat: z.enum(["md", "html", "text"]).optional(),
  status: z.string().trim().optional(),
});
export type CurriculumInput = z.infer<typeof curriculumSchema>;

export const studentAssessmentAttemptSchema = z.object({
  classId: z.string().min(1),
  assessmentId: z.string().min(1),
  answer: z.string().min(1).max(5000),
});
export type StudentAssessmentAttemptInput = z.infer<
  typeof studentAssessmentAttemptSchema
>;

export const certificateIssueSchema = z.object({
  classId: z.string().min(1),
  enrollmentId: z.string().min(1),
});
export type CertificateIssueInput = z.infer<typeof certificateIssueSchema>;
