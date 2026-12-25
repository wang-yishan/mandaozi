export type { HanziServiceDeps } from "./hanzi-service";
export { HanziService } from "./hanzi-service";
export { alignPinyinToChars } from "./pinyin";
export { toZhuyin, toZhuyinList } from "./pinyin-to-zhuyin";
export { BOPOMOFO_SYLLABLES, TONE_MARK_TO_BASE, ZHUYIN_TONE_MARK } from "./data";
export type { ZhuyinTone } from "./data";
export type { CharacterAnnotation, AnnotatedText } from "./annotation";
export { annotateText, buildCharacterAnnotations } from "./annotation";
export type {
  HanziInfoProvider,
  HanziRenderer,
  HanziWriterHandle,
} from "./ports";
export { animation, normal, presets, stroke, test } from "./presets";
export { buildStrokeStepModels, buildStrokeStepSvgs } from "./stroke-steps";
export type {
  HanziStrokeData,
  HanziStrokeStepLine,
  HanziStrokeStepModel,
  HanziStrokeStepOptions,
  HanziStrokeStepPath,
} from "./stroke-steps";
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
