import "server-only";

import { redirect } from "next/navigation";
import { getServerSession } from "@/features/auth/server/session";
import {
  deriveWorldStatus,
  isWorldAccessible,
  normalizeWorldProgress,
} from "../domain/world-progression";
import { dbWorldProgressStore } from "../infrastructure/adapters/db-world-progress-store";
import type { WorldPrototypeProgress } from "../types/progress";
import type { World } from "../types/world";
import { worldRoutes } from "../utils/routes";
import { getPlayerWorlds } from "./world-data";

export interface WorldAccessContext {
  userId: string;
  worlds: World[];
  progress: WorldPrototypeProgress;
}

export async function getWorldAccessContext(): Promise<WorldAccessContext | null> {
  const session = await getServerSession();
  const userId = session?.user?.id;
  if (!userId) return null;
  try {
    const [worlds, rawProgress] = await Promise.all([
      getPlayerWorlds(),
      dbWorldProgressStore.getProgress(userId),
    ]);
    const progress = normalizeWorldProgress(rawProgress, worlds);
    return { userId, worlds, progress };
  } catch (error) {
    console.error("[world-client] getWorldAccessContext failed:", error);
    throw error;
  }
}

export async function requireWorldAccessContext(): Promise<WorldAccessContext> {
  const ctx = await getWorldAccessContext();
  if (!ctx) redirect("/login");
  return ctx;
}

export function assertWorldUnlocked(
  worldId: string,
  ctx: WorldAccessContext,
): World {
  const world = ctx.worlds.find((w) => w.id === worldId);
  if (!world) redirect(worldRoutes.explorer());
  if (!isWorldAccessible(world, ctx.progress, ctx.worlds)) {
    redirect(worldRoutes.explorer());
  }
  return world;
}

export function getWorldAccessStatus(worldId: string, ctx: WorldAccessContext) {
  const world = ctx.worlds.find((w) => w.id === worldId);
  if (!world)
    return { world: null, unlocked: false, status: "locked" as const };
  const unlocked = isWorldAccessible(world, ctx.progress, ctx.worlds);
  const status = deriveWorldStatus(world, ctx.progress, ctx.worlds);
  return { world, unlocked, status };
}
