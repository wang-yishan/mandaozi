import type { QuestActivity } from "../types/activity";

export const MOCK_ACTIVITIES: QuestActivity[] = [
  {
    id: "act-hanzi-nihao",
    questId: "quest-greet-villager",
    objectiveId: "obj-recognize-hanzi",
    kind: "hanzi_recognition",
    title: "Hanzi Recognition",
    prompt: "Which Hanzi means “hello”?",
    xp: 20,
    feedbackCorrect: "Correct! 你好 (Nǐ hǎo) means hello.",
    feedbackWrong: "Not quite. 你好 is the Hanzi for hello.",
    payload: {
      targetHanzi: "你好",
      pinyin: "Nǐ hǎo",
      meaning: "hello",
      options: [
        { id: "opt-nihao", hanzi: "你好", label: "Nǐ hǎo" },
        { id: "opt-xiexie", hanzi: "谢谢", label: "Xièxie" },
        { id: "opt-zaijian", hanzi: "再见", label: "Zàijiàn" },
        { id: "opt-shui", hanzi: "水", label: "Shuǐ" },
      ],
      correctOptionId: "opt-nihao",
    },
  },
  {
    id: "act-vocab-match",
    questId: "quest-greet-villager",
    objectiveId: "obj-match-vocab",
    kind: "vocabulary_matching",
    title: "Vocabulary Matching",
    prompt: "Match each Mandarin word to its meaning.",
    xp: 20,
    feedbackCorrect: "Nice! You matched all the greetings correctly.",
    feedbackWrong:
      "Some pairs are off. Try matching the greeting to its meaning.",
    payload: {
      pairs: [
        { id: "p1", left: "你好", right: "Hello" },
        { id: "p2", left: "谢谢", right: "Thank you" },
        { id: "p3", left: "再见", right: "Goodbye" },
      ],
    },
  },
  {
    id: "act-listening-nihao",
    questId: "quest-greet-villager",
    objectiveId: "obj-listen-greeting",
    kind: "listening_comprehension",
    title: "Listening Comprehension",
    prompt: "Listen and choose what you hear.",
    xp: 20,
    feedbackCorrect: "Sharp ears! You heard 你好 (Nǐ hǎo).",
    feedbackWrong: "Listen again — the audio says 你好 (Nǐ hǎo), hello.",
    payload: {
      audioText: "你好",
      audioLabel: "Play audio: Nǐ hǎo",
      options: [
        { id: "l-nihao", label: "你好 — Hello" },
        { id: "l-xiexie", label: "谢谢 — Thank you" },
        { id: "l-zaijian", label: "再见 — Goodbye" },
        { id: "l-qing", label: "请 — Please" },
      ],
      correctOptionId: "l-nihao",
      transcript: "你好 (Nǐ hǎo)",
    },
  },
  {
    id: "act-sentence-arrange",
    questId: "quest-greet-villager",
    objectiveId: "obj-arrange-sentence",
    kind: "sentence_arrangement",
    title: "Sentence Arrangement",
    prompt: "Arrange the words to form: “I am a student.”",
    xp: 20,
    feedbackCorrect: "Perfect! 我是学生 means “I am a student.”",
    feedbackWrong: "Almost. The correct order is: 我 是 学生。",
    payload: {
      tokens: ["学生", "我", "是"],
      correctOrder: ["我", "是", "学生"],
      translation: "I am a student.",
    },
  },
  {
    id: "act-dialogue-practice",
    questId: "quest-greet-villager",
    objectiveId: "obj-dialogue-reply",
    kind: "dialogue_practice",
    title: "Dialogue Practice",
    prompt: "Choose the best reply to Lao Chen.",
    xp: 20,
    feedbackCorrect: "Natural reply! You greeted Lao Chen politely.",
    feedbackWrong: "Try a greeting response. 你好！ is the best fit here.",
    payload: {
      npcName: "Lao Chen",
      npcAvatar: "🍵",
      npcLine: "Hello! Are you new here?",
      npcLineHanzi: "你好！你是新来的吗？",
      npcLinePinyin: "Nǐ hǎo! Nǐ shì xīn lái de ma?",
      options: [
        {
          id: "d-nihao",
          text: "Hello! Yes, I am new.",
          hanzi: "你好！我是新来的。",
          pinyin: "Nǐ hǎo! Wǒ shì xīn lái de.",
          isCorrect: true,
          responseFeedback: "Great! A friendly and natural response.",
        },
        {
          id: "d-zaijian",
          text: "Goodbye!",
          hanzi: "再见！",
          pinyin: "Zàijiàn!",
          isCorrect: false,
          responseFeedback: "That's a farewell, not a greeting reply.",
        },
        {
          id: "d-duibuqi",
          text: "Sorry.",
          hanzi: "对不起。",
          pinyin: "Duìbuqǐ.",
          isCorrect: false,
          responseFeedback:
            "Polite, but it doesn't answer Lao Chen's greeting.",
        },
      ],
    },
  },
];

export function getActivitiesByQuestId(questId: string) {
  return MOCK_ACTIVITIES.filter((a) => a.questId === questId);
}

export function getActivityById(id: string) {
  return MOCK_ACTIVITIES.find((a) => a.id === id);
}
