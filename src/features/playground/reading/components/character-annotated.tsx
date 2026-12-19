import { buildCharacterAnnotations } from "@/lib/hanzi";
import { toZhuyinList } from "@/lib/hanzi";
import { cn } from "@/lib/utils";

type AnnotatedTextProps = {
  text: string;
  pinyin?: readonly string[];
  zhuyin?: readonly string[];
  showAnnotation?: boolean;
  className?: string;
  hanziClassName?: string;
  annotationClassName?: string;
};

export function AnnotatedText({
  text,
  pinyin = [],
  zhuyin,
  showAnnotation = true,
  className,
  hanziClassName,
  annotationClassName,
}: AnnotatedTextProps) {
  const resolvedZhuyin = zhuyin ?? (pinyin.length > 0 ? toZhuyinList(pinyin) : []);
  const characters = buildCharacterAnnotations(text, pinyin, resolvedZhuyin);

  return (
    <span
      className={cn(
        "inline-flex flex-wrap items-end gap-x-2 gap-y-1 align-bottom",
        className,
      )}
    >
      {characters.map((char, index) => {
        const key = `${char.hanzi}-${index}`;
        const hasAnnotation =
          showAnnotation && (char.zhuyin.length > 0 || char.pinyin.length > 0);

        return (
          <span
            key={key}
            className="inline-flex min-w-[1ch] flex-col items-center leading-none"
          >
            {showAnnotation ? (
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

            {showAnnotation ? (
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
