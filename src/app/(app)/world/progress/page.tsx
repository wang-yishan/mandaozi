import { WorldProgressView } from "@/modules/world/components/progress/world-progress-view";
import { getPlayerWorlds } from "@/modules/world/server/world-data";

export const instant = false;

export default async function Page() {
  const worlds = await getPlayerWorlds();
  return <WorldProgressView worlds={worlds} />;
}
