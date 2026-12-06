export interface Npc {
  id: string;
  name: string;
  role: string;
  avatar: string; // emoji or short visual token
  personality: string;
  dialogue: Dialogue;
}

export interface Dialogue {
  id: string;
  npcId: string;
  lines: DialogueLine[];
  responses: DialogueResponseOption[];
}

export interface DialogueLine {
  id: string;
  speaker: "npc" | "narrator";
  text: string;
  hanzi?: string;
  pinyin?: string;
  translation?: string;
  audioText?: string;
}

export interface DialogueResponseOption {
  id: string;
  text: string;
  hanzi?: string;
  pinyin?: string;
  feedback: string;
  isRecommended?: boolean;
}
