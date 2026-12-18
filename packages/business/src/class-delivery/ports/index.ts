import type { EnrollmentAccessRecord } from "../domain/lifecycle";

export type { EnrollmentAccessRecord };

export interface EnrollmentAccessReader {
  getAccessRecord(
    userId: string,
    classId: string,
  ): Promise<EnrollmentAccessRecord | null>;
}

export interface PublishedContent {
  status: string;
}
