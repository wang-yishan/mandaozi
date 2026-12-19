# practice-pinyin-zhuyin (shared entrypoint)

Pure logic/types/constants are re-exported from `@mandaozi/business/practice-pinyin-zhuyin`.

Web-only concerns (moved to feature group):
- audio: `src/features/practice/pinyin-zhuyin/audio/audio.ts` (browser SpeechSynthesis/Audio)
- state: `src/features/practice/pinyin-zhuyin/state/store.ts` (Zustand)
- UI: `src/features/practice/pinyin-zhuyin/components/*`
