import { getHanziService } from "@/lib/hanzi";
import type { PinyinSpellPort } from "../shared/ports";

/**
 * Web composition root helpers for playground business logic.
 * Native clients can provide their own factories implementing the same ports.
 */
export function getWebPinyinSpellPort(): PinyinSpellPort {
  return getHanziService();
}
