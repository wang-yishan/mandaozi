import type { SpeechPort } from "@mandaozi/shared/playground/shared/ports";

export function isSpeechSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

export function stopSpeech(): void {
  if (!isSpeechSupported()) return;
  window.speechSynthesis.cancel();
}

export function speakHanzi(text: string): boolean {
  if (!isSpeechSupported()) return false;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "zh-CN";
  utterance.rate = 0.85;
  window.speechSynthesis.speak(utterance);
  return true;
}

export const webSpeechPort: SpeechPort = {
  speak: speakHanzi,
  stop: stopSpeech,
  isSupported: isSpeechSupported,
};
