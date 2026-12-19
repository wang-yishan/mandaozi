import type { MaterialStatus } from "../domain/schema";

export interface MaterialStatusWritePort {
  setMaterialStatus(materialId: string, status: MaterialStatus): Promise<unknown>;
}

export async function setClassMaterialStatus(
  port: MaterialStatusWritePort,
  input: { materialId: string; status: MaterialStatus },
) {
  return port.setMaterialStatus(input.materialId, input.status);
}
