import { eq } from "drizzle-orm";
import type { Db } from "../index";
import { db as defaultDb } from "../index";
import {
  cmsWorldActivities,
  cmsWorldDialogues,
  cmsWorldLocations,
  cmsWorldNpcs,
  cmsWorldObjectives,
  cmsWorldQuests,
  cmsWorldRegions,
  cmsWorldScenarios,
  cmsWorlds,
} from "../schema";
import { MOCK_ACTIVITIES } from "@/modules/world-client/mock/activities";
import { MOCK_NPCS } from "@/modules/world-client/mock/npcs";
import { MOCK_QUESTS } from "@/modules/world-client/mock/quests";
import { MOCK_WORLDS } from "@/modules/world-client/mock/worlds";

type WorldSeedCounts = {
  worlds: number;
  regions: number;
  locations: number;
  scenarios: number;
  npcs: number;
  dialogues: number;
  quests: number;
  objectives: number;
  activities: number;
};

function now() {
  return new Date();
}

async function upsert(
  database: Db,
  table: any,
  id: string,
  values: Record<string, unknown>,
) {
  const existing = await database
    .select({ id: (table as any).id })
    .from(table)
    .where(eq((table as any).id, id))
    .get();
  if (existing) {
    const { createdAt: _createdAt, ...rest } = values;
    await database
      .update(table)
      .set({ ...rest, updatedAt: now() })
      .where(eq((table as any).id, id))
      .run();
  } else {
    await database
      .insert(table)
      .values({ id, ...values, createdAt: values.createdAt ?? now(), updatedAt: values.updatedAt ?? now() })
      .run();
  }
}

export async function seedWorlds(database: Db = defaultDb): Promise<WorldSeedCounts> {
  const t = now();
  const counts: WorldSeedCounts = {
    worlds: 0,
    regions: 0,
    locations: 0,
    scenarios: 0,
    npcs: 0,
    dialogues: 0,
    quests: 0,
    objectives: 0,
    activities: 0,
  };

  const questById = new Map(MOCK_QUESTS.map((q) => [q.id, q]));
  const npcById = new Map(MOCK_NPCS.map((n) => [n.id, n]));
  const activitiesByQuest = new Map<string, typeof MOCK_ACTIVITIES>();
  for (const a of MOCK_ACTIVITIES) {
    const arr = activitiesByQuest.get(a.questId) ?? [];
    arr.push(a);
    activitiesByQuest.set(a.questId, arr);
  }

  // location -> world resolution for NPCs/dialogues
  const locationWorld = new Map<string, string>();
  const locationScenario = new Map<string, { id: string; npcIds: string[]; questIds: string[] }>();
  for (const world of MOCK_WORLDS) {
    for (const region of world.regions ?? []) {
      for (const loc of region.locations ?? []) {
        locationWorld.set(loc.id, world.id);
        if (loc.scenario) {
          locationScenario.set(loc.id, {
            id: loc.scenario.id,
            npcIds: loc.scenario.npcIds ?? [],
            questIds: loc.scenario.questIds ?? [],
          });
        }
      }
    }
  }

  for (const world of MOCK_WORLDS) {
    await upsert(database, cmsWorlds, world.id, {
      slug: world.slug,
      order: world.order,
      name: world.name,
      subtitle: world.subtitle,
      theme: world.theme,
      description: world.description,
      coverGradient: world.coverGradient,
      coverAccent: world.coverAccent,
      icon: world.icon,
      mapImageUrl: null,
      totalExp: world.totalExp,
      unlockRequirementsJson: JSON.stringify(world.unlockRequirements ?? []),
      completionRequirementsJson: JSON.stringify(world.completionRequirements ?? []),
      contentStatus: "published",
      publishedAt: t,
      createdBy: "system-seed",
      updatedBy: "system-seed",
      createdAt: t,
      updatedAt: t,
    });
    counts.worlds++;

    for (const region of world.regions ?? []) {
      await upsert(database, cmsWorldRegions, region.id, {
        worldId: world.id,
        order: region.order,
        name: region.name,
        description: region.description ?? "",
        mapX: (region as any).mapX ?? null,
        mapY: (region as any).mapY ?? null,
        createdAt: t,
        updatedAt: t,
      });
      counts.regions++;

      for (const loc of region.locations ?? []) {
        await upsert(database, cmsWorldLocations, loc.id, {
          worldId: world.id,
          regionId: region.id,
          order: loc.order,
          name: loc.name,
          description: loc.description ?? "",
          sceneEmoji: loc.sceneEmoji ?? "📍",
          sceneGradient: loc.sceneGradient ?? "",
          backgroundImageUrl: (loc as any).backgroundImageUrl ?? null,
          mapX: (loc as any).mapX ?? null,
          mapY: (loc as any).mapY ?? null,
          createdAt: t,
          updatedAt: t,
        });
        counts.locations++;

        const sc = loc.scenario;
        if (sc) {
          await upsert(database, cmsWorldScenarios, sc.id, {
            worldId: world.id,
            locationId: loc.id,
            title: sc.title,
            narrative: sc.narrative ?? "",
            goal: sc.goal ?? "",
            npcIdsJson: JSON.stringify(sc.npcIds ?? []),
            questIdsJson: JSON.stringify(sc.questIds ?? []),
            createdAt: t,
            updatedAt: t,
          });
          counts.scenarios++;

          for (const npcId of sc.npcIds ?? []) {
            const npc = npcById.get(npcId);
            if (!npc) continue;
            await upsert(database, cmsWorldNpcs, npc.id, {
              worldId: world.id,
              name: npc.name,
              role: npc.role ?? "",
              avatar: npc.avatar ?? "🙂",
              personality: npc.personality ?? "",
              createdAt: t,
              updatedAt: t,
            });
            counts.npcs++;

            await upsert(database, cmsWorldDialogues, npc.dialogue.id, {
              worldId: world.id,
              npcId: npc.id,
              scenarioId: sc.id,
              linesJson: JSON.stringify(npc.dialogue.lines ?? []),
              responsesJson: JSON.stringify(npc.dialogue.responses ?? []),
              createdAt: t,
              updatedAt: t,
            });
            counts.dialogues++;
          }
        }

        for (const qs of loc.quests ?? []) {
          const full = questById.get(qs.id);
          if (!full) continue;
          await upsert(database, cmsWorldQuests, full.id, {
            worldId: full.worldId,
            locationId: full.locationId,
            scenarioId: full.scenarioId,
            type: full.type,
            order: full.order,
            title: full.title,
            description: full.description ?? "",
            story: full.story ?? "",
            requirementsJson: JSON.stringify(full.requirements ?? []),
            rewardJson: JSON.stringify(full.reward ?? { exp: 0 }),
            activityIdsJson: JSON.stringify(full.activityIds ?? []),
            challengeConfigJson:
              full.type === "challenge"
                ? JSON.stringify({ passScorePercent: 70 })
                : null,
            contentStatus: "published",
            createdAt: t,
            updatedAt: t,
          });
          counts.quests++;

          for (const [idx, obj] of (full.objectives ?? []).entries()) {
            await upsert(database, cmsWorldObjectives, obj.id, {
              worldId: full.worldId,
              questId: full.id,
              order: idx,
              text: obj.text,
              required: obj.required ?? true,
              targetActivityId: obj.targetActivityId ?? null,
              createdAt: t,
              updatedAt: t,
            });
            counts.objectives++;
          }

          for (const act of activitiesByQuest.get(full.id) ?? []) {
            await upsert(database, cmsWorldActivities, act.id, {
              worldId: full.worldId,
              questId: act.questId,
              objectiveId: act.objectiveId,
              kind: act.kind,
              title: act.title,
              prompt: act.prompt,
              xp: act.xp ?? 0,
              payloadJson: JSON.stringify((act as any).payload ?? {}),
              feedbackCorrect: act.feedbackCorrect ?? "Correct!",
              feedbackWrong: act.feedbackWrong ?? "Try again.",
              createdAt: t,
              updatedAt: t,
            });
            counts.activities++;
          }
        }
      }
    }
  }

  // Second pass: keep scenario quest/npc refs in sync with final data.
  for (const world of MOCK_WORLDS) {
    for (const region of world.regions ?? []) {
      for (const loc of region.locations ?? []) {
        const sc = loc.scenario;
        if (!sc) continue;
        await database
          .update(cmsWorldScenarios)
          .set({
            npcIdsJson: JSON.stringify(sc.npcIds ?? []),
            questIdsJson: JSON.stringify(sc.questIds ?? []),
            updatedAt: now(),
          })
          .where(eq(cmsWorldScenarios.id, sc.id))
          .run();
      }
    }
  }

  return counts;
}
