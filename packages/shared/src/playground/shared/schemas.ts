import { z } from "zod";

export const localizedTextSchema = z.object({
  id: z.string().min(1),
  en: z.string().min(1),
});

export const hanziVocabItemSchema = z.object({
  char: z.string().min(1),
  meaningKey: z.string().min(1),
});

export const hanziCategorySchema = z.object({
  id: z.enum(["home", "cafe"]),
  titleKey: z.string().min(1),
  descriptionKey: z.string().min(1),
  icon: z.enum(["house", "coffee"]),
  sampleChar: z.string().min(1),
  items: z.array(hanziVocabItemSchema).min(1),
});
