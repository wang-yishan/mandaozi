import { buildCharacterAnnotations } from "@/lib/hanzi";
import { toZhuyinList } from "@/lib/hanzi";
import { cn } from "@/lib/utils";

type AnnotatedTextProps = {
  text: string;
  pinyin?: readonly string[];
  zhuyin?: readonly string[];
  /** Legacy toggle for both rows. Prefer showPinyin/showZhuyin. */
  showAnnotation?: boolean;
  showPinyin?: boolean;
  showZhuyin?: boolean;
  className?: string;
  hanziClassName?: string;
  annotationClassName?: string;
};

export function AnnotatedText({
  text,
  pinyin = [],
  zhuyin,
  showAnnotation = true,
  showPinyin,
  showZhuyin,
  className,
  hanziClassName,
  annotationClassName,
}: AnnotatedTextProps) {
  const resolvedZhuyin =
    zhuyin ?? (pinyin.length > 0 ? toZhuyinList(pinyin) : []);
  const characters = buildCharacterAnnotations(text, pinyin, resolvedZhuyin);
  const showPinyinRow = showPinyin ?? showAnnotation;
  const showZhuyinRow = showZhuyin ?? showAnnotation;

  return (
    <span
      className={cn(
        "inline-flex flex-wrap items-end gap-x-2 gap-y-1 align-bottom",
        className,
      )}
    >
      {characters.map((char, index) => {
        const key = `${char.hanzi}-${index}`;

        return (
          <span
            key={key}
            className="inline-flex min-w-[1ch] flex-col items-center leading-none"
          >
            {showZhuyinRow ? (
              <span
                className={cn(
                  "min-h-[0.9em] font-sans text-[10px] leading-none text-muted-foreground sm:text-[11px]",
                  annotationClassName,
                )}
                aria-hidden={char.zhuyin ? undefined : "true"}
              >
                {char.zhuyin || "\u00A0"}
              </span>
            ) : null}

            <span
              className={cn(
                "hanzi leading-none text-foreground",
                hanziClassName ?? "text-2xl font-semibold sm:text-3xl",
              )}
            >
              {char.hanzi}
            </span>

            {showPinyinRow ? (
              <span
                className={cn(
                  "min-h-[0.9em] font-sans text-[10px] leading-none text-muted-foreground sm:text-[11px]",
                  annotationClassName,
                )}
                aria-hidden={char.pinyin ? undefined : "true"}
              >
                {char.pinyin || "\u00A0"}
              </span>
            ) : null}
          </span>
        );
      })}
    </span>
  );
}
