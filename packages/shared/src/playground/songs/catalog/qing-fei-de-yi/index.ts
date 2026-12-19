import songData from "./song.json";
import { qingFeiDeYiMeta } from "./meta";
import type { RegisteredSong } from "../types";
import type { SongData } from "../../schema";

export const qingFeiDeYi: RegisteredSong = {
  meta: qingFeiDeYiMeta,
  data: songData as SongData,
};

export { qingFeiDeYiMeta };
