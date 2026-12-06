import type { QuestActivity } from "../../types/activity";
import type { Npc } from "../../types/npc";
import type { Quest } from "../../types/quest";
import type { Location, Region } from "../../types/world";
import { buildLocation, buildNpc, buildQuest } from "../seed-builders";

const meiLin = { name: "Mei Lin", avatar: "🧭" };
const grandmaLin = buildNpc({
  id: "npc-grandma-lin",
  name: "Grandma Lin",
  role: "Family Elder",
  avatar: "👵",
  personality: "Kind, gentle, speaks slowly and clearly.",
  dialogueId: "dlg-grandma-lin-home",
  lines: [
    {
      speaker: "narrator",
      text: "A warm family home smells of fresh tea and rice.",
    },
    {
      speaker: "npc",
      text: "Welcome to our home! We are happy to meet you.",
      hanzi: "欢迎来我们家！见到你我们很高兴。",
      pinyin: "Huānyíng lái wǒmen jiā! Jiàndào nǐ wǒmen hěn gāoxìng.",
      translation: "Welcome to our home! We are happy to meet you.",
      audioText: "欢迎来我们家！见到你我们很高兴。",
    },
  ],
  responses: [
    {
      id: "r-gl-1",
      text: "Nice to meet you!",
      hanzi: "很高兴认识你！",
      pinyin: "Hěn gāoxìng rènshi nǐ!",
      feedback: "Warm and polite.",
      isRecommended: true,
    },
    {
      id: "r-gl-2",
      text: "Goodbye.",
      hanzi: "再见。",
      pinyin: "Zàijiàn.",
      feedback: "That's a farewell, not a greeting.",
    },
  ],
});

const uncleBao = buildNpc({
  id: "npc-uncle-bao",
  name: "Uncle Bao",
  role: "Morning Runner",
  avatar: "🌅",
  personality: "Cheerful and energetic in the morning.",
  dialogueId: "dlg-uncle-bao-morning",
  lines: [
    {
      speaker: "narrator",
      text: "The courtyard is bright. Uncle Bao stretches and smiles.",
    },
    {
      speaker: "npc",
      text: "Good morning! Did you sleep well?",
      hanzi: "早上好！你睡得好吗？",
      pinyin: "Zǎoshang hǎo! Nǐ shuì de hǎo ma?",
      translation: "Good morning! Did you sleep well?",
      audioText: "早上好！你睡得好吗？",
    },
  ],
  responses: [
    {
      id: "r-ub-1",
      text: "Good morning! Very well.",
      hanzi: "早上好！很好。",
      pinyin: "Zǎoshang hǎo! Hěn hǎo.",
      feedback: "Friendly morning reply.",
      isRecommended: true,
    },
    {
      id: "r-ub-2",
      text: "Thank you.",
      hanzi: "谢谢。",
      pinyin: "Xièxie.",
      feedback: "Polite, but answer the morning greeting first.",
    },
  ],
});

const villageSquareMain = buildQuest(
  {
    id: "quest-meet-the-guide",
    worldId: "world-1",
    locationId: "loc-village-square",
    scenarioId: "sc-village-square",
    type: "main",
    order: 1,
    title: "Meet the Guide",
    description: "Introduce yourself to Mei Lin in the village square.",
    story:
      "Mei Lin is ready to show you around. Start with a friendly introduction.",
    reward: { exp: 90, unlocks: ["loc-family-house"] },
    vocab: [
      { hanzi: "我", pinyin: "wǒ", meaning: "I / me" },
      { hanzi: "你", pinyin: "nǐ", meaning: "you" },
      { hanzi: "叫", pinyin: "jiào", meaning: "to be called" },
    ],
    distractor: { hanzi: "茶", pinyin: "chá", meaning: "tea" },
    sentence: {
      tokens: ["叫", "我", "小明"],
      correctOrder: ["我", "叫", "小明"],
      translation: "My name is Xiaoming.",
    },
    dialogue: {
      npcLine: "What's your name?",
      npcLineHanzi: "你叫什么名字？",
      npcLinePinyin: "Nǐ jiào shénme míngzi?",
      correct: {
        text: "My name is Xiaoming.",
        hanzi: "我叫小明。",
        pinyin: "Wǒ jiào Xiǎomíng.",
        feedback: "Great introduction!",
      },
      wrong1: {
        text: "Thank you.",
        hanzi: "谢谢。",
        pinyin: "Xièxie.",
        feedback: "Polite, but Mei Lin asked your name.",
      },
      wrong2: {
        text: "Goodbye.",
        hanzi: "再见。",
        pinyin: "Zàijiàn.",
        feedback: "You just arrived!",
      },
    },
  },
  meiLin,
  1,
);

const villageSquareSide = buildQuest(
  {
    id: "quest-count-to-three",
    worldId: "world-1",
    locationId: "loc-village-square",
    scenarioId: "sc-village-square",
    type: "side",
    order: 2,
    title: "Count to Three",
    description: "Practice simple numbers with Mei Lin.",
    story: "Mei Lin teaches you your first Mandarin numbers.",
    reward: { exp: 70 },
    vocab: [
      { hanzi: "一", pinyin: "yī", meaning: "one" },
      { hanzi: "二", pinyin: "èr", meaning: "two" },
      { hanzi: "三", pinyin: "sān", meaning: "three" },
    ],
    distractor: { hanzi: "水", pinyin: "shuǐ", meaning: "water" },
    sentence: {
      tokens: ["三", "二", "一"],
      correctOrder: ["一", "二", "三"],
      translation: "One, two, three.",
    },
    dialogue: {
      npcLine: "Can you count one, two, three?",
      npcLineHanzi: "你会数一二三吗？",
      npcLinePinyin: "Nǐ huì shǔ yī èr sān ma?",
      correct: {
        text: "One, two, three!",
        hanzi: "一，二，三！",
        pinyin: "Yī, èr, sān!",
        feedback: "Perfect counting!",
      },
      wrong1: {
        text: "I am Xiaoming.",
        hanzi: "我叫小明。",
        pinyin: "Wǒ jiào Xiǎomíng.",
        feedback: "That's an introduction, not counting.",
      },
      wrong2: {
        text: "Tea, please.",
        hanzi: "请给我茶。",
        pinyin: "Qǐng gěi wǒ chá.",
        feedback: "Not numbers.",
      },
    },
  },
  meiLin,
  2,
);

const familyHouseMain = buildQuest(
  {
    id: "quest-meet-the-family",
    worldId: "world-1",
    locationId: "loc-family-house",
    scenarioId: "sc-family-home",
    type: "main",
    order: 1,
    title: "Meet the Family",
    description: "Learn family words with Grandma Lin.",
    story:
      "Grandma Lin introduces her family. Learn how to name family members.",
    reward: { exp: 90, unlocks: ["loc-morning-courtyard"] },
    vocab: [
      { hanzi: "妈妈", pinyin: "māma", meaning: "mother" },
      { hanzi: "爸爸", pinyin: "bàba", meaning: "father" },
      { hanzi: "家", pinyin: "jiā", meaning: "home / family" },
    ],
    distractor: { hanzi: "茶", pinyin: "chá", meaning: "tea" },
    sentence: {
      tokens: ["家", "我的", "是", "这"],
      correctOrder: ["这", "是", "我的", "家"],
      translation: "This is my home.",
    },
    dialogue: {
      npcLine: "This is my family. Who is this?",
      npcLineHanzi: "这是我的家人。这是谁？",
      npcLinePinyin: "Zhè shì wǒ de jiārén. Zhè shì shéi?",
      correct: {
        text: "This is mother.",
        hanzi: "这是妈妈。",
        pinyin: "Zhè shì māma.",
        feedback: "Yes! 妈妈 means mother.",
      },
      wrong1: {
        text: "This is tea.",
        hanzi: "这是茶。",
        pinyin: "Zhè shì chá.",
        feedback: "Tea is not a family member.",
      },
      wrong2: {
        text: "Goodbye.",
        hanzi: "再见。",
        pinyin: "Zàijiàn.",
        feedback: "Try naming a family member.",
      },
    },
  },
  { name: grandmaLin.name, avatar: grandmaLin.avatar },
  3,
);

const familyHouseSide = buildQuest(
  {
    id: "quest-family-names",
    worldId: "world-1",
    locationId: "loc-family-house",
    scenarioId: "sc-family-home",
    type: "side",
    order: 2,
    title: "Family Names",
    description: "Practice saying who is who in the family.",
    story: "Grandma Lin points to family photos and asks you to name them.",
    reward: { exp: 70 },
    vocab: [
      { hanzi: "哥哥", pinyin: "gēge", meaning: "older brother" },
      { hanzi: "姐姐", pinyin: "jiějie", meaning: "older sister" },
      { hanzi: "爱", pinyin: "ài", meaning: "love" },
    ],
    distractor: { hanzi: "水", pinyin: "shuǐ", meaning: "water" },
    sentence: {
      tokens: ["家人", "我", "爱"],
      correctOrder: ["我", "爱", "家人"],
      translation: "I love my family.",
    },
    dialogue: {
      npcLine: "Do you love your family?",
      npcLineHanzi: "你爱你的家人吗？",
      npcLinePinyin: "Nǐ ài nǐ de jiārén ma?",
      correct: {
        text: "I love my family.",
        hanzi: "我爱我的家人。",
        pinyin: "Wǒ ài wǒ de jiārén.",
        feedback: "Sweet and correct!",
      },
      wrong1: {
        text: "I am a student.",
        hanzi: "我是学生。",
        pinyin: "Wǒ shì xuésheng.",
        feedback: "That doesn't answer the question.",
      },
      wrong2: {
        text: "One two three.",
        hanzi: "一二三。",
        pinyin: "Yī èr sān.",
        feedback: "Numbers are not the answer here.",
      },
    },
  },
  { name: grandmaLin.name, avatar: grandmaLin.avatar },
  4,
);

const morningCourtyard = buildLocation({
  id: "loc-morning-courtyard",
  worldId: "world-1",
  regionId: "region-family-home",
  order: 2,
  name: "Morning Courtyard",
  description: "A sunny courtyard where the family starts the day.",
  sceneEmoji: "🌅",
  sceneGradient: "from-[#fff7ed] via-[#f5f7fb] to-[#ecfeff]",
  scenario: {
    id: "sc-morning-courtyard",
    title: "A New Morning",
    narrative:
      "Morning light fills the courtyard. Uncle Bao greets you and teaches you daily words.",
    goal: "Learn morning greetings and daily routine words.",
  },
  npc: {
    id: "npc-uncle-bao",
    name: "Uncle Bao",
    role: "Morning Runner",
    avatar: "🌅",
    personality: "Cheerful and energetic in the morning.",
    dialogueId: "dlg-uncle-bao-morning",
    lines: [
      {
        speaker: "narrator",
        text: "The courtyard is bright. Uncle Bao stretches and smiles.",
      },
      {
        speaker: "npc",
        text: "Good morning! Did you sleep well?",
        hanzi: "早上好！你睡得好吗？",
        pinyin: "Zǎoshang hǎo! Nǐ shuì de hǎo ma?",
        translation: "Good morning! Did you sleep well?",
        audioText: "早上好！你睡得好吗？",
      },
    ],
    responses: [
      {
        id: "r-ub-1",
        text: "Good morning! Very well.",
        hanzi: "早上好！很好。",
        pinyin: "Zǎoshang hǎo! Hěn hǎo.",
        feedback: "Friendly morning reply.",
        isRecommended: true,
      },
      {
        id: "r-ub-2",
        text: "Thank you.",
        hanzi: "谢谢。",
        pinyin: "Xièxie.",
        feedback: "Polite, but answer the morning greeting first.",
      },
    ],
  },
  quests: [
    {
      id: "quest-morning-greeting",
      worldId: "world-1",
      locationId: "loc-morning-courtyard",
      scenarioId: "sc-morning-courtyard",
      type: "main",
      order: 1,
      title: "Morning Greeting",
      description: "Greet Uncle Bao and learn morning words.",
      story: "Start the day with a bright Mandarin greeting.",
      reward: { exp: 90 },
      vocab: [
        { hanzi: "早上好", pinyin: "zǎoshang hǎo", meaning: "good morning" },
        { hanzi: "今天", pinyin: "jīntiān", meaning: "today" },
        { hanzi: "很好", pinyin: "hěn hǎo", meaning: "very good" },
      ],
      distractor: { hanzi: "再见", pinyin: "zàijiàn", meaning: "goodbye" },
      sentence: {
        tokens: ["早上好", "你", "！"],
        correctOrder: ["你", "早上好", "！"],
        translation: "Good morning to you!",
      },
      dialogue: {
        npcLine: "Good morning! How are you today?",
        npcLineHanzi: "早上好！你今天好吗？",
        npcLinePinyin: "Zǎoshang hǎo! Nǐ jīntiān hǎo ma?",
        correct: {
          text: "Good morning! I'm very good.",
          hanzi: "早上好！我很好。",
          pinyin: "Zǎoshang hǎo! Wǒ hěn hǎo.",
          feedback: "A perfect morning greeting!",
        },
        wrong1: {
          text: "Goodbye.",
          hanzi: "再见。",
          pinyin: "Zàijiàn.",
          feedback: "It's morning, not time to leave.",
        },
        wrong2: {
          text: "I want tea.",
          hanzi: "我要茶。",
          pinyin: "Wǒ yào chá.",
          feedback: "Answer the greeting first.",
        },
      },
    },
    {
      id: "quest-daily-routine",
      worldId: "world-1",
      locationId: "loc-morning-courtyard",
      scenarioId: "sc-morning-courtyard",
      type: "challenge",
      order: 2,
      title: "Daily Routine",
      description: "Name simple daily actions in Mandarin.",
      story: "Uncle Bao shows his morning routine. Can you keep up?",
      reward: { exp: 70, badge: "Early Bird" },
      vocab: [
        { hanzi: "吃", pinyin: "chī", meaning: "to eat" },
        { hanzi: "喝", pinyin: "hē", meaning: "to drink" },
        { hanzi: "去", pinyin: "qù", meaning: "to go" },
      ],
      distractor: { hanzi: "爱", pinyin: "ài", meaning: "love" },
      sentence: {
        tokens: ["水", "喝", "我"],
        correctOrder: ["我", "喝", "水"],
        translation: "I drink water.",
      },
      dialogue: {
        npcLine: "What do you do in the morning?",
        npcLineHanzi: "你早上做什么？",
        npcLinePinyin: "Nǐ zǎoshang zuò shénme?",
        correct: {
          text: "I drink water.",
          hanzi: "我喝水。",
          pinyin: "Wǒ hē shuǐ.",
          feedback: "Good daily routine sentence!",
        },
        wrong1: {
          text: "This is mother.",
          hanzi: "这是妈妈。",
          pinyin: "Zhè shì māma.",
          feedback: "That's family, not a routine.",
        },
        wrong2: {
          text: "One two three.",
          hanzi: "一二三。",
          pinyin: "Yī èr sān.",
          feedback: "Numbers don't answer the question.",
        },
      },
    },
  ],
});

export const W1_EXTRA_NPCS: Npc[] = [grandmaLin, morningCourtyard.npc];
export const W1_EXTRA_QUESTS: Quest[] = [
  villageSquareMain.quest,
  villageSquareSide.quest,
  familyHouseMain.quest,
  familyHouseSide.quest,
  ...morningCourtyard.quests,
];
export const W1_EXTRA_ACTIVITIES: QuestActivity[] = [
  ...villageSquareMain.activities,
  ...villageSquareSide.activities,
  ...familyHouseMain.activities,
  ...familyHouseSide.activities,
  ...morningCourtyard.activities,
];

export const W1_VILLAGE_SQUARE_QUEST_SUMMARIES = [
  villageSquareMain.summary,
  villageSquareSide.summary,
];
export const W1_FAMILY_HOUSE_QUEST_SUMMARIES = [
  familyHouseMain.summary,
  familyHouseSide.summary,
];
export const W1_MORNING_COURTYARD_LOCATION: Location =
  morningCourtyard.location;
export const W1_MORNING_COURTYARD_REGION: Region = {
  id: "region-family-home",
  worldId: "world-1",
  order: 2,
  name: "Family Home",
  description: "Learn family words and daily routines.",
  locations: [],
};
