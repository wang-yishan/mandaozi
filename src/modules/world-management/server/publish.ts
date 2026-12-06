import type {
  CmsWorldAggregate,
  PublishValidationIssue,
  PublishValidationResult,
} from "../types/cms";

export function validateWorldForPublish(
  aggregate: CmsWorldAggregate,
): PublishValidationResult {
  const issues: PublishValidationIssue[] = [];
  const {
    world,
    regions,
    locations,
    scenarios,
    npcs,
    dialogues,
    quests,
    activities,
  } = aggregate;

  const err = (
    entityType: PublishValidationIssue["entityType"],
    path: string,
    message: string,
    entityId?: string,
  ) => issues.push({ severity: "error", entityType, entityId, path, message });
  const warn = (
    entityType: PublishValidationIssue["entityType"],
    path: string,
    message: string,
    entityId?: string,
  ) =>
    issues.push({ severity: "warning", entityType, entityId, path, message });

  if (!world.name.trim())
    err("world", "name", "World name is required.", world.id);
  if (!world.slug.trim())
    err("world", "slug", "World slug is required.", world.id);
  if (!world.description.trim())
    warn("world", "description", "World description is empty.", world.id);
  if (regions.length === 0)
    err("world", "regions", "World must have at least one region.", world.id);

  const regionIds = new Set(regions.map((r) => r.id));
  const locationIds = new Set(locations.map((l) => l.id));
  const scenarioIds = new Set(scenarios.map((s) => s.id));
  const npcIds = new Set(npcs.map((n) => n.id));
  const questIds = new Set(quests.map((q) => q.id));
  const activityIds = new Set(activities.map((a) => a.id));

  for (const region of regions) {
    if (!region.name.trim())
      err(
        "region",
        `regions.${region.id}.name`,
        "Region name is required.",
        region.id,
      );
  }

  for (const location of locations) {
    if (!location.name.trim())
      err(
        "location",
        `locations.${location.id}.name`,
        "Location name is required.",
        location.id,
      );
    if (!regionIds.has(location.regionId))
      err(
        "location",
        `locations.${location.id}.regionId`,
        "Location references missing region.",
        location.id,
      );
  }

  for (const scenario of scenarios) {
    if (!scenario.title.trim())
      err(
        "scenario",
        `scenarios.${scenario.id}.title`,
        "Scenario title is required.",
        scenario.id,
      );
    if (!locationIds.has(scenario.locationId))
      err(
        "scenario",
        `scenarios.${scenario.id}.locationId`,
        "Scenario references missing location.",
        scenario.id,
      );
    for (const npcId of scenario.npcIds) {
      if (!npcIds.has(npcId))
        err(
          "scenario",
          `scenarios.${scenario.id}.npcIds`,
          `Scenario references missing NPC ${npcId}.`,
          scenario.id,
        );
    }
  }

  for (const npc of npcs) {
    if (!npc.name.trim())
      err("npc", `npcs.${npc.id}.name`, "NPC name is required.", npc.id);
    if (!npc.dialogue?.lines?.length)
      warn(
        "npc",
        `npcs.${npc.id}.dialogue.lines`,
        "NPC has no dialogue lines.",
        npc.id,
      );
  }

  for (const dialogue of dialogues) {
    if (!npcIds.has(dialogue.npcId))
      err(
        "dialogue",
        `dialogues.${dialogue.id}.npcId`,
        "Dialogue references missing NPC.",
        dialogue.id,
      );
  }

  const objectivesByQuest = new Map<string, typeof aggregate.objectives>();
  for (const obj of aggregate.objectives) {
    const arr = objectivesByQuest.get(obj.questId) ?? [];
    arr.push(obj);
    objectivesByQuest.set(obj.questId, arr);
  }

  for (const quest of quests) {
    if (!quest.title.trim())
      err(
        "quest",
        `quests.${quest.id}.title`,
        "Quest title is required.",
        quest.id,
      );
    if (!locationIds.has(quest.locationId))
      err(
        "quest",
        `quests.${quest.id}.locationId`,
        "Quest references missing location.",
        quest.id,
      );
    if (!scenarioIds.has(quest.scenarioId))
      err(
        "quest",
        `quests.${quest.id}.scenarioId`,
        "Quest references missing scenario.",
        quest.id,
      );
    if (quest.reward.exp < 0)
      err(
        "reward",
        `quests.${quest.id}.reward.exp`,
        "Reward EXP cannot be negative.",
        quest.id,
      );

    const objs = objectivesByQuest.get(quest.id) ?? [];
    if (objs.length === 0)
      err(
        "quest",
        `quests.${quest.id}.objectives`,
        "Quest must have at least one objective.",
        quest.id,
      );

    for (const obj of objs) {
      if (!obj.text.trim())
        err(
          "objective",
          `objectives.${obj.id}.text`,
          "Objective text is required.",
          obj.id,
        );
      if (obj.targetActivityId && !activityIds.has(obj.targetActivityId))
        err(
          "objective",
          `objectives.${obj.id}.targetActivityId`,
          "Objective references missing activity.",
          obj.id,
        );
      if (obj.required && !obj.targetActivityId)
        warn(
          "objective",
          `objectives.${obj.id}.targetActivityId`,
          "Required objective has no attached activity.",
          obj.id,
        );
    }

    for (const activityId of quest.activityIds) {
      if (!activityIds.has(activityId))
        err(
          "activity",
          `quests.${quest.id}.activityIds`,
          `Quest references missing activity ${activityId}.`,
          quest.id,
        );
    }

    if (quest.type === "challenge") {
      const cfg = quest.challengeConfig;
      if (!cfg) {
        err(
          "quest",
          `quests.${quest.id}.challengeConfig`,
          "Challenge quest must have challenge config.",
          quest.id,
        );
      } else {
        const hasAny =
          cfg.timeLimitSeconds != null ||
          cfg.maxAttempts != null ||
          cfg.passScorePercent != null;
        if (!hasAny)
          err(
            "quest",
            `quests.${quest.id}.challengeConfig`,
            "Challenge config must define at least one rule.",
            quest.id,
          );
      }
    }
  }

  for (const activity of activities) {
    if (!questIds.has(activity.questId))
      err(
        "activity",
        `activities.${activity.id}.questId`,
        "Activity references missing quest.",
        activity.id,
      );
    if (!activity.title.trim())
      err(
        "activity",
        `activities.${activity.id}.title`,
        "Activity title is required.",
        activity.id,
      );
    if (!activity.prompt.trim())
      err(
        "activity",
        `activities.${activity.id}.prompt`,
        "Activity prompt is required.",
        activity.id,
      );
  }

  // requirement graph basic checks
  const allWorldIds = new Set([world.id]);
  const checkReqs = (reqs: any[], scope: string) => {
    for (const req of reqs ?? []) {
      if (req?.type === "complete_world" && req.worldId === world.id)
        err(
          "requirement",
          scope,
          "World cannot require completing itself.",
          world.id,
        );
      if (
        req?.worldId &&
        !allWorldIds.has(req.worldId) &&
        !req.worldId.startsWith("world-")
      ) {
        // allow external refs by ID; warn only
        warn(
          "requirement",
          scope,
          `Requirement references external world ${req.worldId}.`,
          world.id,
        );
      }
    }
  };
  checkReqs(world.unlockRequirements as any[], "world.unlockRequirements");
  checkReqs(
    world.completionRequirements as any[],
    "world.completionRequirements",
  );

  return { ok: !issues.some((i) => i.severity === "error"), issues };
}
