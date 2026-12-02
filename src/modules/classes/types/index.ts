export const CLASS_LEVELS = ["beginner", "elementary", "intermediate"] as const;
export type ClassLevel = (typeof CLASS_LEVELS)[number];

export const CLASS_STATUSES = [
  "draft",
  "upcoming",
  "active",
  "completed",
  "archived",
] as const;
export type ClassStatus = (typeof CLASS_STATUSES)[number];

export const PROGRAM_DURATION_UNITS = ["months"] as const;
export type ProgramDurationUnit = (typeof PROGRAM_DURATION_UNITS)[number];

export const CLASS_STUDENT_TYPES = ["user", "intensive_registration"] as const;
export type ClassStudentType = (typeof CLASS_STUDENT_TYPES)[number];

export interface ClassInstructorRecord {
  id: string;
  classId: string;
  adminUserId: string;
  adminName: string;
  adminUsername: string | null;
  adminEmail: string | null;
  createdAt: string;
}

export interface ClassStudentRecord {
  id: string;
  classId: string;
  studentType: ClassStudentType;
  userId: string | null;
  intensiveRegistrationId: string | null;
  studentName: string;
  studentPhone: string | null;
  studentEmail: string | null;
  createdAt: string;
}

export interface ClassBatchListItem {
  id: string;
  name: string;
  code: string;
  programId: string | null;
  batchId: string | null;
  curriculumId: string | null;
  description: string;
  learningObjectives: string;
  programDurationValue: number;
  programDurationUnit: ProgramDurationUnit;
  startDate: string;
  endDate: string;
  maxStudentCapacity: number;
  level: ClassLevel;
  status: ClassStatus;
  archivedAt: string | null;
  createdAt: string;
  updatedAt: string;
  instructorCount: number;
  enrolledCount: number;
  instructors: ClassInstructorRecord[];
  students: ClassStudentRecord[];
}

export interface AssignableAdminOption {
  id: string;
  name: string;
  username: string | null;
  email: string | null;
  role: string;
}

export interface AssignableStudentOption {
  key: string; // user:<id> or intensive:<id>
  studentType: ClassStudentType;
  userId: string | null;
  intensiveRegistrationId: string | null;
  name: string;
  phone: string | null;
  email: string | null;
  batchNumber?: number | null;
  sourceLabel: string;
}

export interface ClassFormValues {
  name: string;
  code: string;
  programId: string | null;
  batchId: string | null;
  curriculumId: string | null;
  description: string;
  learningObjectives: string;
  programDurationValue: number;
  programDurationUnit: ProgramDurationUnit;
  startDate: string;
  endDate: string;
  maxStudentCapacity: number;
  level: ClassLevel;
  status: Exclude<ClassStatus, "archived">;
  instructorIds: string[];
  students: Array<{
    studentType: ClassStudentType;
    userId: string | null;
    intensiveRegistrationId: string | null;
  }>;
}

export interface ClassPreviewLesson {
  id: string;
  title: string;
  content: string;
  sequence: number;
  estimatedMinutes: number | null;
}

export interface ClassPreviewModule {
  id: string;
  title: string;
  description: string;
  sequence: number;
  lessons: ClassPreviewLesson[];
}

export interface ClassPreviewCurriculum {
  id: string;
  name: string;
  description: string;
  modules: ClassPreviewModule[];
}

export interface ClassPreviewDetail {
  id: string;
  name: string;
  code: string;
  description: string;
  learningObjectives: string;
  programDurationValue: number;
  programDurationUnit: ProgramDurationUnit;
  startDate: string;
  endDate: string;
  maxStudentCapacity: number;
  enrolledCount: number;
  level: ClassLevel;
  status: ClassStatus;
  programName: string | null;
  batchName: string | null;
  curriculum: ClassPreviewCurriculum | null;
  instructorNames: string[];
}

export interface UpcomingClassOption {
  id: string;
  name: string;
  code: string;
  level: ClassLevel;
  startDate: string;
  endDate: string;
}
