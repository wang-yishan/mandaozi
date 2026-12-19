import type { ClassStatus } from "../types";

export interface ClassRecordForPolicy {
  id: string;
  status: ClassStatus;
}

export interface ClassReaderPort {
  getById(id: string): Promise<ClassRecordForPolicy | null>;
  isCodeTaken(code: string, excludeClassId?: string): Promise<boolean>;
}
