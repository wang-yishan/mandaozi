import qingFeiDeYi from "../songs/data/qing-fei-de-yi.json";
import type { ReadingStory } from "./types";

export const READING_STORIES: readonly ReadingStory[] = [
  {
    id: "home-scene",
    locationId: "home",
    titleKey: "reading.stories.home.title",
    lines: [
      {
        id: "home-1",
        speakerKey: "reading.story.speakers.a",
        hanzi: "这是我的家。",
        meaningKey: "reading.stories.home.lines.1",
      },
      {
        id: "home-2",
        speakerKey: "reading.story.speakers.b",
        hanzi: "你的家很大！",
        meaningKey: "reading.stories.home.lines.2",
      },
      {
        id: "home-3",
        speakerKey: "reading.story.speakers.a",
        hanzi: "书在桌上，灯在床边。",
        meaningKey: "reading.stories.home.lines.3",
      },
      {
        id: "home-4",
        speakerKey: "reading.story.speakers.b",
        hanzi: "门和窗都很新。",
        meaningKey: "reading.stories.home.lines.4",
      },
      {
        id: "home-5",
        speakerKey: "reading.story.speakers.a",
        hanzi: "来，坐这椅子。",
        meaningKey: "reading.stories.home.lines.5",
      },
    ],
  },
  {
    id: "cafe-scene",
    locationId: "cafe",
    titleKey: "reading.stories.cafe.title",
    lines: [
      {
        id: "cafe-1",
        speakerKey: "reading.story.speakers.a",
        hanzi: "你好！欢迎来店里。",
        meaningKey: "reading.stories.cafe.lines.1",
      },
      {
        id: "cafe-2",
        speakerKey: "reading.story.speakers.b",
        hanzi: "我要一杯咖啡。",
        meaningKey: "reading.stories.cafe.lines.2",
      },
      {
        id: "cafe-3",
        speakerKey: "reading.story.speakers.a",
        hanzi: "要加糖和奶吗？",
        meaningKey: "reading.stories.cafe.lines.3",
      },
      {
        id: "cafe-4",
        speakerKey: "reading.story.speakers.b",
        hanzi: "不要糖，谢谢。我坐这。",
        meaningKey: "reading.stories.cafe.lines.4",
      },
      {
        id: "cafe-5",
        speakerKey: "reading.story.speakers.a",
        hanzi: "好，你的茶也好了。",
        meaningKey: "reading.stories.cafe.lines.5",
      },
    ],
  },
  {
    id: qingFeiDeYi.id,
    locationId: "song",
    title: qingFeiDeYi.title,
    artist: qingFeiDeYi.artist,
    lines: qingFeiDeYi.lines,
  },
] as const;

export function getStoryByLocationId(
  locationId: ReadingStory["locationId"],
): ReadingStory | undefined {
  return READING_STORIES.find((story) => story.locationId === locationId);
}
