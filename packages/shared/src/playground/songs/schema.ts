import { z } from "zod";
import { localizedTextSchema } from "../shared/schemas";

export const songLineSchema = z.object({
  id: z.string().min(1),
  hanzi: z.string().min(1),
  pinyin: z.array(z.string()),
  meaning: localizedTextSchema,
});

export const songDataSchema = z.object({
  id: z.string().min(1),
  title: localizedTextSchema,
  artist: z.string().min(1),
  lines: z.array(songLineSchema).min(1),
});

export const songTranslationMapSchema = z.record(
  z.string().min(1),
  localizedTextSchema,
);

export type SongLine = z.infer<typeof songLineSchema>;
export type SongData = z.infer<typeof songDataSchema>;
export type SongTranslationMap = z.infer<typeof songTranslationMapSchema>;
