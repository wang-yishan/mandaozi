const DEFAULT_ITEMS = [
  "欢迎来到MANDAOZI",
  "WELCOME TO MANDAOZI",
  "BELAJAR MANDARIN",
  "加油 JIĀYÓU",
  "HSK 1-2",
  "DAFTAR GRATIS",
  "听说读写",
  "Ayo Belajar Mandarin",
];

export function Marquee({ items = DEFAULT_ITEMS }: { items?: string[] }) {
  const list = [...items, ...items];
  return (
    <div
      className="overflow-x-auto bg-[var(--red)] py-3 text-white [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      aria-hidden="true"
    >
      <div className="animate-ref-marquee flex w-max gap-8 whitespace-nowrap px-4 font-semibold tracking-wide">
        {list.map((item, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: static duplicated decorative list
          <span key={`${item}-${i}`} className="flex items-center gap-8">
            <span>{item}</span>
            <span className="text-[var(--scene-window)]">✦</span>
          </span>
        ))}
      </div>
    </div>
  );
}
