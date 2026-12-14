import type { HanziCategory } from "../types";

export const HANZI_CATEGORIES: readonly HanziCategory[] = [
  {
    id: "home",
    titleKey: "vocab.categories.home.title",
    descriptionKey: "vocab.categories.home.description",
    icon: "house",
    sampleChar: "家",
    items: [
      { char: "家", meaningKey: "vocab.items.home.jia" },
      { char: "门", meaningKey: "vocab.items.home.men" },
      { char: "窗", meaningKey: "vocab.items.home.chuang" },
      { char: "桌", meaningKey: "vocab.items.home.zhuo" },
      { char: "椅", meaningKey: "vocab.items.home.yi" },
      { char: "床", meaningKey: "vocab.items.home.chuangBed" },
      { char: "灯", meaningKey: "vocab.items.home.deng" },
      { char: "书", meaningKey: "vocab.items.home.shu" },
    ],
  },
  {
    id: "cafe",
    titleKey: "vocab.categories.cafe.title",
    descriptionKey: "vocab.categories.cafe.description",
    icon: "coffee",
    sampleChar: "咖",
    items: [
      { char: "咖", meaningKey: "vocab.items.cafe.ka" },
      { char: "啡", meaningKey: "vocab.items.cafe.fei" },
      { char: "茶", meaningKey: "vocab.items.cafe.cha" },
      { char: "杯", meaningKey: "vocab.items.cafe.bei" },
      { char: "店", meaningKey: "vocab.items.cafe.dian" },
      { char: "糖", meaningKey: "vocab.items.cafe.tang" },
      { char: "奶", meaningKey: "vocab.items.cafe.nai" },
      { char: "坐", meaningKey: "vocab.items.cafe.zuo" },
    ],
  },
] as const;

export function getCategoryById(id: HanziCategory["id"]) {
  return HANZI_CATEGORIES.find((category) => category.id === id);
}
