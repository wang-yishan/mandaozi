import { buildAttendanceMarkCommand } from "../domain/attendance";
import type { AttendanceMarkInput } from "../domain/schema";

export interface AttendanceWritePort {
  markAttendance(command: ReturnType<typeof buildAttendanceMarkCommand>): Promise<unknown>;
}

export async function markClassAttendance(
  port: AttendanceWritePort,
  input: AttendanceMarkInput & { markedBy: string },
) {
  const command = buildAttendanceMarkCommand(input);
  return port.markAttendance(command);
}
