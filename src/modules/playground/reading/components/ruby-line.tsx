type Props = {
  text: string;
  pinyin: string[] | undefined;
  showPinyin: boolean;
};

export function RubyLine({ text, pinyin, showPinyin }: Props) {
  const chars = Array.from(text);

  return (
    <p className="hanzi text-2xl leading-relaxed text-foreground sm:text-3xl">
      {chars.map((char, index) => {
        const reading = pinyin?.[index] ?? "";
        const key = `${char}-${index}`;

        if (!showPinyin || !reading) {
          return (
            <span key={key} className="inline-block whitespace-pre">
              {char}
            </span>
          );
        }

        return (
          <ruby key={key} className="mx-[1px]">
            {char}
            <rp>(</rp>
            <rt className="text-[0.55em] font-sans font-medium text-[var(--primary)]">
              {reading}
            </rt>
            <rp>)</rp>
          </ruby>
        );
      })}
    </p>
  );
}
