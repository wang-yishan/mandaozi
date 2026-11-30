import { eq } from "drizzle-orm";
import type { Db } from "../index";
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
import { MOCK_WORLDS } from "@/modules/world/mock/worlds";
import { MOCK_QUESTS } from "@/modules/world/mock/quests";
import { MOCK_NPCS } from "@/modules/world/mock/npcs";
import { MOCK_ACTIVITIES } from "@/modules/world/mock/activities";

function ts() {
  return new Date();
}

export async function backfillLegacyWorldCms(database: Db) {
  const now = ts();
  let worlds = 0;
  let regions = 0;
  let locations = 0;
  let scenarios = 0;
  let npcs = 0;
  let dialogues = 0;
  let quests = 0;
  let objectives = 0;
  let activities = 0;

  const questById = new Map(MOCK_QUESTS.map((q) => [q.id, q]));
  const npcById = new Map(MOCK_NPCS.map((n) => [n.id, n]));
  const activitiesByQuest = new Map<string, typeof MOCK_ACTIVITIES>();
  for (const a of MOCK_ACTIVITIES) {
    const arr = activitiesByQuest.get(a.questId) ?? [];
    arr.push(a);
    activitiesByQuest.set(a.questId, arr);
  }

  for (const world of MOCK_WORLDS) {
    const existing = await database
      .select({ id: cmsWorlds.id })
      .from(cmsWorlds)
      .where(eq(cmsWorlds.id, world.id))
      .get();
    if (existing) continue;

    await database
      .insert(cmsWorlds)
      .values({
        id: world.id,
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
        publishedAt: now,
        createdBy: "system-backfill",
        updatedBy: "system-backfill",
        createdAt: now,
        updatedAt: now,
      })
      .run();
    worlds++;

    for (const region of world.regions ?? []) {
      await database
      .insert(cmsWorldRegions)
        .values({
          id: region.id,
          worldId: world.id,
          order: region.order,
          name: region.name,
          description: region.description ?? "",
          mapX: null,
          mapY: null,
          createdAt: now,
          updatedAt: now,
        })
        .onConflictDoNothing()
        .run();
      regions++;

      for (const loc of region.locations ?? []) {
        await database
      .insert(cmsWorldLocations)
          .values({
            id: loc.id,
            worldId: world.id,
            regionId: region.id,
            order: loc.order,
            name: loc.name,
            description: loc.description ?? "",
            sceneEmoji: loc.sceneEmoji ?? "📍",
            sceneGradient: loc.sceneGradient ?? "",
            backgroundImageUrl: null,
            mapX: null,
            mapY: null,
            createdAt: now,
            updatedAt: now,
          })
          .onConflictDoNothing()
          .run();
        locations++;

        const sc = loc.scenario;
        if (sc) {
          await database
      .insert(cmsWorldScenarios)
            .values({
              id: sc.id,
              worldId: world.id,
              locationId: loc.id,
              title: sc.title,
              narrative: sc.narrative ?? "",
              goal: sc.goal ?? "",
              npcIdsJson: JSON.stringify(sc.npcIds ?? []),
              questIdsJson: JSON.stringify(sc.questIds ?? []),
              createdAt: now,
              updatedAt: now,
            })
            .onConflictDoNothing()
            .run();
          scenarios++;

          for (const npcId of sc.npcIds ?? []) {
            const npc = npcById.get(npcId);
            if (!npc) continue;
            await database
      .insert(cmsWorldNpcs)
              .values({
                id: npc.id,
                worldId: world.id,
                name: npc.name,
                role: npc.role ?? "",
                avatar: npc.avatar ?? "🙂",
                personality: npc.personality ?? "",
                createdAt: now,
                updatedAt: now,
              })
              .onConflictDoNothing()
              .run();
            npcs++;

            await database
      .insert(cmsWorldDialogues)
              .values({
                id: npc.dialogue.id,
                worldId: world.id,
                npcId: npc.id,
                scenarioId: sc.id,
                linesJson: JSON.stringify(npc.dialogue.lines ?? []),
                responsesJson: JSON.stringify(npc.dialogue.responses ?? []),
                createdAt: now,
                updatedAt: now,
              })
              .onConflictDoNothing()
              .run();
            dialogues++;
          }
        }

        for (const qs of loc.quests ?? []) {
          const full = questById.get(qs.id);
          if (!full) continue;
          await database
      .insert(cmsWorldQuests)
            .values({
              id: full.id,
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
              challengeConfigJson: full.type === "challenge" ? JSON.stringify({ passScorePercent: 70 }) : null,
              contentStatus: "published",
              createdAt: now,
              updatedAt: now,
            })
            .onConflictDoNothing()
            .run();
          quests++;

          for (const [idx, obj] of (full.objectives ?? []).entries()) {
            await database
      .insert(cmsWorldObjectives)
              .values({
                id: obj.id,
                worldId: full.worldId,
                questId: full.id,
                order: idx,
                text: obj.text,
                required: obj.required ?? true,
                targetActivityId: obj.targetActivityId ?? null,
                createdAt: now,
                updatedAt: now,
              })
              .onConflictDoNothing()
              .run();
            objectives++;
          }

          for (const act of activitiesByQuest.get(full.id) ?? []) {
            await database
      .insert(cmsWorldActivities)
              .values({
                id: act.id,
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
                createdAt: now,
                updatedAt: now,
              })
              .onConflictDoNothing()
              .run();
            activities++;
          }
        }
      }
    }
  }

  return { worlds, regions, locations, scenarios, npcs, dialogues, quests, objectives, activities };
}
