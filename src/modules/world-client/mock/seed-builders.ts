import type { QuestActivity } from "../types/activity";
import type { Npc } from "../types/npc";
import type { Quest } from "../types/quest";
import type { Location, QuestSummary, Region, Scenario } from "../types/world";

export type VocabItem = {
  hanzi: string;
  pinyin: string;
  meaning: string;
};

export type QuestSpec = {
  id: string;
  worldId: string;
  locationId: string;
  scenarioId: string;
  type: "main" | "side" | "challenge";
  order: number;
  title: string;
  description: string;
  story: string;
  reward: { exp: number; badge?: string; unlocks?: string[] };
  vocab: [VocabItem, VocabItem, VocabItem];
  distractor: VocabItem;
  sentence: { tokens: string[]; correctOrder: string[]; translation: string };
  dialogue: {
    npcLine: string;
    npcLineHanzi: string;
    npcLinePinyin: string;
    correct: { text: string; hanzi: string; pinyin: string; feedback: string };
    wrong1: { text: string; hanzi: string; pinyin: string; feedback: string };
    wrong2: { text: string; hanzi: string; pinyin: string; feedback: string };
  };
};

export type NpcSpec = {
  id: string;
  name: string;
  role: string;
  avatar: string;
  personality: string;
  dialogueId: string;
  lines: Array<{
    speaker: "narrator" | "npc";
    text: string;
    hanzi?: string;
    pinyin?: string;
    translation?: string;
    audioText?: string;
  }>;
  responses: Array<{
    id: string;
    text: string;
    hanzi?: string;
    pinyin?: string;
    feedback: string;
    isRecommended?: boolean;
  }>;
};

export type LocationSpec = {
  id: string;
  worldId: string;
  regionId: string;
  order: number;
  name: string;
  description: string;
  sceneEmoji: string;
  sceneGradient: string;
  scenario: {
    id: string;
    title: string;
    narrative: string;
    goal: string;
  };
  npc: NpcSpec;
  quests: [QuestSpec, QuestSpec];
};

export type RegionSpec = {
  id: string;
  worldId: string;
  order: number;
  name: string;
  description: string;
  locations: [LocationSpec, LocationSpec];
};

const KIND_ROTATION = [
  ["hanzi_recognition", "vocabulary_matching", "dialogue_practice"],
  ["listening_comprehension", "sentence_arrangement", "dialogue_practice"],
  ["hanzi_recognition", "listening_comprehension", "sentence_arrangement"],
  ["vocabulary_matching", "listening_comprehension", "dialogue_practice"],
] as const;

function pickKinds(orderSeed: number) {
  return KIND_ROTATION[Math.abs(orderSeed) % KIND_ROTATION.length];
}

function actId(questId: string, n: number) {
  return `act-${questId}-${n}`;
}
function objId(questId: string, n: number) {
  return `obj-${questId}-${n}`;
}

export function buildQuest(
  spec: QuestSpec,
  npc: { name: string; avatar: string },
  kindSeed: number,
): { quest: Quest; activities: QuestActivity[]; summary: QuestSummary } {
  const kinds = pickKinds(kindSeed);
  const [v1, v2, v3] = spec.vocab;
  const d = spec.distractor;

  const objectives = kinds.map((kind, i) => ({
    id: objId(spec.id, i + 1),
    questId: spec.id,
    text:
      kind === "hanzi_recognition"
        ? `Recognize "${v1.meaning}" in Hanzi`
        : kind === "vocabulary_matching"
          ? `Match key words from ${spec.title}`
          : kind === "listening_comprehension"
            ? `Understand a spoken phrase`
            : kind === "sentence_arrangement"
              ? `Build a correct sentence`
              : `Choose the best reply`,
    required: true,
    targetActivityId: actId(spec.id, i + 1),
  }));

  const activities: QuestActivity[] = kinds.map((kind, i) => {
    const base = {
      id: actId(spec.id, i + 1),
      questId: spec.id,
      objectiveId: objId(spec.id, i + 1),
      xp: Math.max(10, Math.round(spec.reward.exp / 3 / 5) * 5),
      feedbackCorrect: "Correct! Nice work.",
      feedbackWrong: "Not quite. Try again.",
    };

    if (kind === "hanzi_recognition") {
      return {
        ...base,
        kind,
        title: "Hanzi Recognition",
        prompt: `Which Hanzi means "${v1.meaning}"?`,
        feedbackCorrect: `Correct! ${v1.hanzi} (${v1.pinyin}) means ${v1.meaning}.`,
        feedbackWrong: `Not quite. ${v1.hanzi} is the Hanzi for "${v1.meaning}".`,
        payload: {
          targetHanzi: v1.hanzi,
          pinyin: v1.pinyin,
          meaning: v1.meaning,
          options: [
            { id: `${base.id}-o1`, hanzi: v1.hanzi, label: v1.pinyin },
            { id: `${base.id}-o2`, hanzi: v2.hanzi, label: v2.pinyin },
            { id: `${base.id}-o3`, hanzi: v3.hanzi, label: v3.pinyin },
            { id: `${base.id}-o4`, hanzi: d.hanzi, label: d.pinyin },
          ],
          correctOptionId: `${base.id}-o1`,
        },
      };
    }

    if (kind === "vocabulary_matching") {
      return {
        ...base,
        kind,
        title: "Vocabulary Matching",
        prompt: "Match each Mandarin word to its meaning.",
        feedbackCorrect: "Great matching!",
        feedbackWrong: "Some pairs are off. Try again.",
        payload: {
          pairs: [
            { id: `${base.id}-p1`, left: v1.hanzi, right: v1.meaning },
            { id: `${base.id}-p2`, left: v2.hanzi, right: v2.meaning },
            { id: `${base.id}-p3`, left: v3.hanzi, right: v3.meaning },
          ],
        },
      };
    }

    if (kind === "listening_comprehension") {
      return {
        ...base,
        kind,
        title: "Listening Comprehension",
        prompt: "Listen and choose what you hear.",
        feedbackCorrect: `Sharp ears! You heard ${v1.hanzi} (${v1.pinyin}).`,
        feedbackWrong: `Listen again — the audio says ${v1.hanzi} (${v1.pinyin}).`,
        payload: {
          audioText: v1.hanzi,
          audioLabel: `Play audio: ${v1.pinyin}`,
          options: [
            { id: `${base.id}-l1`, label: `${v1.hanzi} — ${v1.meaning}` },
            { id: `${base.id}-l2`, label: `${v2.hanzi} — ${v2.meaning}` },
            { id: `${base.id}-l3`, label: `${v3.hanzi} — ${v3.meaning}` },
            { id: `${base.id}-l4`, label: `${d.hanzi} — ${d.meaning}` },
          ],
          correctOptionId: `${base.id}-l1`,
          transcript: `${v1.hanzi} (${v1.pinyin})`,
        },
      };
    }

    if (kind === "sentence_arrangement") {
      return {
        ...base,
        kind,
        title: "Sentence Arrangement",
        prompt: `Arrange the words to form: “${spec.sentence.translation}”`,
        feedbackCorrect: `Perfect! ${spec.sentence.correctOrder.join("")} means “${spec.sentence.translation}”.`,
        feedbackWrong: `The correct order is: ${spec.sentence.correctOrder.join(" ")}.`,
        payload: {
          tokens: spec.sentence.tokens,
          correctOrder: spec.sentence.correctOrder,
          translation: spec.sentence.translation,
        },
      };
    }

    return {
      ...base,
      kind: "dialogue_practice",
      title: "Dialogue Practice",
      prompt: `Choose the best reply to ${npc.name}.`,
      feedbackCorrect: "Natural reply!",
      feedbackWrong: "Try a more natural response.",
      payload: {
        npcName: npc.name,
        npcAvatar: npc.avatar,
        npcLine: spec.dialogue.npcLine,
        npcLineHanzi: spec.dialogue.npcLineHanzi,
        npcLinePinyin: spec.dialogue.npcLinePinyin,
        options: [
          {
            id: `${base.id}-d1`,
            text: spec.dialogue.correct.text,
            hanzi: spec.dialogue.correct.hanzi,
            pinyin: spec.dialogue.correct.pinyin,
            isCorrect: true,
            responseFeedback: spec.dialogue.correct.feedback,
          },
          {
            id: `${base.id}-d2`,
            text: spec.dialogue.wrong1.text,
            hanzi: spec.dialogue.wrong1.hanzi,
            pinyin: spec.dialogue.wrong1.pinyin,
            isCorrect: false,
            responseFeedback: spec.dialogue.wrong1.feedback,
          },
          {
            id: `${base.id}-d3`,
            text: spec.dialogue.wrong2.text,
            hanzi: spec.dialogue.wrong2.hanzi,
            pinyin: spec.dialogue.wrong2.pinyin,
            isCorrect: false,
            responseFeedback: spec.dialogue.wrong2.feedback,
          },
        ],
      },
    };
  });

  const quest: Quest = {
    id: spec.id,
    worldId: spec.worldId,
    locationId: spec.locationId,
    scenarioId: spec.scenarioId,
    type: spec.type,
    order: spec.order,
    title: spec.title,
    description: spec.description,
    story: spec.story,
    requirements: [],
    objectives,
    reward: spec.reward,
    status: "locked",
    activityIds: activities.map((a) => a.id),
  };

  const summary: QuestSummary = {
    id: quest.id,
    locationId: quest.locationId,
    scenarioId: quest.scenarioId,
    type: quest.type,
    order: quest.order,
    title: quest.title,
    description: quest.description,
    status: "locked",
    reward: quest.reward,
    objectiveCount: quest.objectives.length,
  };

  return { quest, activities, summary };
}

export function buildNpc(spec: NpcSpec): Npc {
  return {
    id: spec.id,
    name: spec.name,
    role: spec.role,
    avatar: spec.avatar,
    personality: spec.personality,
    dialogue: {
      id: spec.dialogueId,
      npcId: spec.id,
      lines: spec.lines.map((l, i) => ({
        id: `${spec.dialogueId}-l${i + 1}`,
        ...l,
      })),
      responses: spec.responses.map((r) => ({ ...r })),
    },
  };
}

export function buildLocation(spec: LocationSpec): {
  location: Location;
  npc: Npc;
  quests: Quest[];
  activities: QuestActivity[];
} {
  const npc = buildNpc(spec.npc);
  const built = spec.quests.map((q, i) =>
    buildQuest(q, { name: npc.name, avatar: npc.avatar }, spec.order * 10 + i),
  );
  const quests = built.map((b) => b.quest);
  const activities = built.flatMap((b) => b.activities);
  const summaries = built.map((b, i) => ({
    ...b.summary,
    status: i === 0 ? ("available" as const) : ("locked" as const),
  }));

  const scenario: Scenario = {
    id: spec.scenario.id,
    locationId: spec.id,
    title: spec.scenario.title,
    narrative: spec.scenario.narrative,
    goal: spec.scenario.goal,
    npcIds: [npc.id],
    questIds: quests.map((q) => q.id),
  };

  const location: Location = {
    id: spec.id,
    worldId: spec.worldId,
    regionId: spec.regionId,
    order: spec.order,
    name: spec.name,
    description: spec.description,
    sceneEmoji: spec.sceneEmoji,
    sceneGradient: spec.sceneGradient,
    status: "locked",
    scenario,
    quests: summaries,
  };

  return { location, npc, quests, activities };
}

export function buildWorldRegions(specs: RegionSpec[]): {
  regions: Region[];
  npcs: Npc[];
  quests: Quest[];
  activities: QuestActivity[];
} {
  const npcs: Npc[] = [];
  const quests: Quest[] = [];
  const activities: QuestActivity[] = [];

  const regions: Region[] = specs.map((r) => {
    const locations = r.locations.map((ls) => {
      const built = buildLocation(ls);
      npcs.push(built.npc);
      quests.push(...built.quests);
      activities.push(...built.activities);
      return built.location;
    });
    return {
      id: r.id,
      worldId: r.worldId,
      order: r.order,
      name: r.name,
      description: r.description,
      locations,
    };
  });

  // unlock next location by patching main quest reward.unlocks
  const flatLocs = regions
    .slice()
    .sort((a, b) => a.order - b.order)
    .flatMap((rg) => rg.locations.slice().sort((a, b) => a.order - b.order));
  for (let i = 0; i < flatLocs.length - 1; i += 1) {
    const cur = flatLocs[i];
    const next = flatLocs[i + 1];
    const main = quests.find(
      (q) => q.locationId === cur.id && q.type === "main",
    );
    if (main) {
      main.reward = { ...main.reward, unlocks: [next.id] };
      const summary = cur.quests.find((q) => q.id === main.id);
      if (summary) summary.reward = main.reward;
    }
  }

  return { regions, npcs, quests, activities };
}
