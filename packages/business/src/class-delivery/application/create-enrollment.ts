import { buildEnrollmentCreateCommand } from "../domain/enrollments";
import type { EnrollmentCreateInput } from "../domain/schema";

export interface EnrollmentIdPort {
  next(prefix: string): string;
}

export interface ClockPort {
  now(): Date;
}

export interface EnrollmentWritePort {
  createEnrollment(command: ReturnType<typeof buildEnrollmentCreateCommand>): Promise<unknown>;
}

export async function createClassEnrollment(
  ports: EnrollmentWritePort & { ids: EnrollmentIdPort; clock: ClockPort },
  input: EnrollmentCreateInput & { adminId: string },
) {
  const command = buildEnrollmentCreateCommand({
    ...input,
    id: ports.ids.next("enr"),
    adminId: input.adminId,
    now: ports.clock.now(),
  });
  return ports.createEnrollment(command);
}
