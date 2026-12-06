import type { Npc } from "../types/npc";
import { SEEDED_NPCS, W1_EXTRA_NPCS } from "./seeded";

const BASE_NPCS: Npc[] = [
  {
    id: "npc-lao-chen",
    name: "Lao Chen",
    role: "Tea House Owner",
    avatar: "🍵",
    personality: "Warm, patient, loves teaching newcomers.",
    dialogue: {
      id: "dlg-lao-chen-greeting",
      npcId: "npc-lao-chen",
      lines: [
        {
          id: "dlg-line-1",
          speaker: "narrator",
          text: "You step into a small tea house at the village gate. A friendly owner waves at you.",
        },
        {
          id: "dlg-line-2",
          speaker: "npc",
          text: "Welcome to my tea house! You look new here.",
          hanzi: "欢迎来到我的茶馆！你是新来的吧？",
          pinyin: "Huānyíng lái dào wǒ de cháguǎn! Nǐ shì xīn lái de ba?",
          translation: "Welcome to my tea house! You are new here, right?",
          audioText: "欢迎来到我的茶馆！你是新来的吧？",
        },
        {
          id: "dlg-line-3",
          speaker: "npc",
          text: "Can you greet me in Mandarin?",
          hanzi: "你会用中文打招呼吗？",
          pinyin: "Nǐ huì yòng Zhōngwén dǎ zhāohū ma?",
          translation: "Can you greet me in Chinese?",
          audioText: "你会用中文打招呼吗？",
        },
      ],
      responses: [
        {
          id: "resp-nihao",
          text: "Hello!",
          hanzi: "你好！",
          pinyin: "Nǐ hǎo!",
          feedback: "Great choice! 你好 is a friendly, natural greeting.",
          isRecommended: true,
        },
        {
          id: "resp-xiexie",
          text: "Thank you!",
          hanzi: "谢谢！",
          pinyin: "Xièxie!",
          feedback:
            "Polite, but not quite a greeting. Try 你好 when meeting someone.",
        },
        {
          id: "resp-zaijian",
          text: "Goodbye!",
          hanzi: "再见！",
          pinyin: "Zàijiàn!",
          feedback: "That's for leaving. For a first greeting, 你好 fits best.",
        },
      ],
    },
  },
  {
    id: "npc-mei-lin",
    name: "Mei Lin",
    role: "Village Guide",
    avatar: "🧭",
    personality: "Energetic and curious, knows every corner of the village.",
    dialogue: {
      id: "dlg-mei-lin-market",
      npcId: "npc-mei-lin",
      lines: [
        {
          id: "dlg-mei-1",
          speaker: "narrator",
          text: "Mei Lin points toward the busy village path.",
        },
        {
          id: "dlg-mei-2",
          speaker: "npc",
          text: "I can show you around. Ready to explore?",
          hanzi: "我可以带你逛逛。准备好了吗？",
          pinyin: "Wǒ kěyǐ dài nǐ guàngguang. Zhǔnbèi hǎo le ma?",
          translation: "I can show you around. Ready?",
          audioText: "我可以带你逛逛。准备好了吗？",
        },
      ],
      responses: [
        {
          id: "resp-ready",
          text: "I'm ready!",
          hanzi: "我准备好了！",
          pinyin: "Wǒ zhǔnbèi hǎo le!",
          feedback: "Nice! You're ready for the next adventure.",
          isRecommended: true,
        },
        {
          id: "resp-later",
          text: "Maybe later.",
          hanzi: "以后吧。",
          pinyin: "Yǐhòu ba.",
          feedback: "That's okay — you can come back when ready.",
        },
      ],
    },
  },
];

export const MOCK_NPCS: Npc[] = [
  ...BASE_NPCS,
  ...W1_EXTRA_NPCS,
  ...SEEDED_NPCS,
];

export function getNpcById(id: string) {
  return MOCK_NPCS.find((n) => n.id === id);
}
