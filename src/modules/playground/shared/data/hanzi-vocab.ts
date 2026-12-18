import { getCategoryById as getCategoryByIdFrom } from "@/lib/playground/shared/catalog";
import { HANZI_CATEGORIES } from "@/lib/playground/shared/hanzi-vocab";

export { HANZI_CATEGORIES };

export function getCategoryById(id: (typeof HANZI_CATEGORIES)[number]["id"]) {
  return getCategoryByIdFrom(HANZI_CATEGORIES, id);
}
