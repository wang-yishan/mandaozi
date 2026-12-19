import { buildBatchCommand } from "../domain/catalog-commands";
import type { BatchInput } from "../domain/schema";

export interface BatchWritePort {
  createBatch(command: ReturnType<typeof buildBatchCommand>, adminId: string): Promise<unknown>;
  updateBatch(id: string, command: ReturnType<typeof buildBatchCommand>): Promise<unknown>;
}

export async function createBatchRecord(
  port: Pick<BatchWritePort, "createBatch">,
  input: BatchInput & { adminId: string },
) {
  const { adminId, ...data } = input;
  return port.createBatch(buildBatchCommand(data), adminId);
}

export async function updateBatchRecord(
  port: Pick<BatchWritePort, "updateBatch">,
  input: { id: string; data: BatchInput },
) {
  return port.updateBatch(input.id, buildBatchCommand(input.data));
}
