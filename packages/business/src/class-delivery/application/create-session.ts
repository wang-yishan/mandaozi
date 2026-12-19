import type { ClassSessionCreateInput } from "../domain/schema";

export interface SessionWritePort {
  createSession(input: ClassSessionCreateInput): Promise<unknown>;
}

export async function createClassSession(
  port: SessionWritePort,
  input: ClassSessionCreateInput,
) {
  return port.createSession(input);
}
