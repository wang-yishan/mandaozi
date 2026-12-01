import { listPrograms } from "@/db/repositories/programs.repo";
import { ProgramsManager } from "@/modules/class-delivery/components/programs-manager";

export const instant = false;
export default async function Page() {
  const items = await listPrograms();
  return <ProgramsManager initial={items as any} />;
}
