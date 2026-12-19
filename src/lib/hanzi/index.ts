export type { HanziScript } from "./cnchar-adapter";
export {
  CncharHanziInfoProvider,
  CncharHanziRenderer,
  convertHanziScript,
  resetCncharAdapterForTests,
} from "./cnchar-adapter";
export type { CreateHanziServiceConfig } from "./factory";
export {
  createHanziService,
  getHanziService,
  resetHanziServiceForTests,
} from "./factory";
export type { HanziServiceDeps } from "./hanzi-service";
export { HanziService } from "./hanzi-service";
export { alignPinyinToChars } from "./pinyin";
export { toZhuyin, toZhuyinList } from "./pinyin-to-zhuyin";
export type { CharacterAnnotation, AnnotatedText } from "./annotation";
export { annotateText, buildCharacterAnnotations } from "./annotation";
export type {
  HanziInfoProvider,
  HanziRenderer,
  HanziWriterHandle,
} from "./ports";
export { animation, normal, presets, stroke, test } from "./presets";
export type { PinyinTone } from "./tone";
export { getPinyinTone } from "./tone";
export type {
  HanziDrawAnimation,
  HanziDrawLine,
  HanziDrawMode,
  HanziDrawOptions,
  HanziDrawStyle,
  HanziDrawTarget,
  HanziDrawTest,
  HanziInfo,
  HanziTestStatus,
  HanziTestStatusEvent,
} from "./types";
