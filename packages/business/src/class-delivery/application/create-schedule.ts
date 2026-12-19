import type { ClassScheduleCreateInput } from "../domain/schema";

export interface ScheduleWritePort {
  createSchedule(input: ClassScheduleCreateInput): Promise<unknown>;
}

export async function createClassSchedule(
  port: ScheduleWritePort,
  input: ClassScheduleCreateInput,
) {
  return port.createSchedule(input);
}
