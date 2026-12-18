/** Small ports (ISP) so platform adapters can be swapped (web/native). */

export interface SpeechPort {
  /** Speak text. Returns false when not supported. */
  speak(text: string): boolean;
  /** Stop any in-progress speech. */
  stop(): void;
  /** Whether speech is available on this platform. */
  isSupported(): boolean;
}

export interface PinyinSpellPort {
  /** Return pinyin for each character in the input, preserving order. */
  spell(text: string): Promise<string[]>;
}
