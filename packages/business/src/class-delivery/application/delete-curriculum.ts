export interface CurriculumDeletePort {
  deleteCurriculum(id: string): Promise<unknown>;
}

export async function deleteCurriculumRecord(
  port: CurriculumDeletePort,
  input: { id: string },
) {
  return port.deleteCurriculum(input.id);
}
