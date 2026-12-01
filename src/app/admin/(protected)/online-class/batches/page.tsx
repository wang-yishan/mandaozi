import { listBatches, listPrograms } from "@/db/repositories/programs.repo";
import { BatchesManager } from "@/modules/class-delivery/components/batches-manager";

export const instant = false;
export default async function Page() {
  const [items, programs] = await Promise.all([listBatches(), listPrograms()]);
  return <BatchesManager initial={items as any} programs={programs as any} />;
}
