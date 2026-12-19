import { AnnotatedText } from "./character-annotated";

type Props = {
  text: string;
  pinyin?: string[];
  zhuyin?: string[];
  showPinyin?: boolean;
  showZhuyin?: boolean;
};

export function RubyLine({
  text,
  pinyin,
  zhuyin,
  showPinyin = true,
  showZhuyin,
}: Props) {
  return (
    <p className="leading-relaxed text-foreground">
      <AnnotatedText
        text={text}
        pinyin={pinyin}
        zhuyin={zhuyin}
        showPinyin={showPinyin}
        showZhuyin={showZhuyin ?? showPinyin}
        hanziClassName="text-2xl font-semibold sm:text-3xl"
      />
    </p>
  );
}
