import { WorldExplorerView } from "@/modules/world/components/explorer/world-explorer-view";
import { getPlayerWorlds } from "@/modules/world/server/world-data";

export const instant = false;

export default async function Page() {
  const worlds = await getPlayerWorlds();
  return <WorldExplorerView worlds={worlds} />;
}
