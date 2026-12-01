import { listCurricula } from "@/db/repositories/curriculum.repo";
import { CurriculumManager } from "@/modules/class-delivery/components/curriculum-manager";

export const instant = false;
export default async function Page() {
  const items = await listCurricula();
  return <CurriculumManager initial={items as any} />;
}
