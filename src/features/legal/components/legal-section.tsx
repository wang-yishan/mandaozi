import type { LegalSection } from "../types";

function Paragraphs({ items }: { items: string[] }) {
  return (
    <>
      {items.map((text) => (
        <p
          key={text}
          className="mt-3 text-sm leading-relaxed text-[var(--muted)] sm:text-[15px]"
        >
          {text.split("\n").map((line, i, arr) => (
            <span key={line}>
              {line}
              {i < arr.length - 1 ? <br /> : null}
            </span>
          ))}
        </p>
      ))}
    </>
  );
}

export function LegalSectionBlock({
  section,
  index,
}: {
  section: LegalSection;
  index: number;
}) {
  const titleId = `${section.id}-title`;
  const displayTitle = section.title.replace(/^\d+\.\s*/, "");

  return (
    <section
      id={section.id}
      aria-labelledby={titleId}
      className="scroll-mt-28 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 shadow-[var(--shadow-card)] sm:p-6"
    >
      <div className="flex items-start gap-3">
        <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-[var(--primary-soft)] text-xs font-black text-[var(--primary)]">
          {index + 1}
        </span>
        <h2
          id={titleId}
          className="pt-0.5 text-lg font-bold tracking-tight text-[var(--ink)] sm:text-xl"
        >
          {displayTitle}
        </h2>
      </div>

      <div className="mt-1 sm:pl-11">
        <Paragraphs items={section.paragraphs} />

        {section.bullets && section.bullets.length > 0 ? (
          <ul className="mt-4 space-y-2.5">
            {section.bullets.map((bullet) => (
              <li
                key={bullet}
                className="flex gap-3 text-sm leading-relaxed text-[var(--muted)] sm:text-[15px]"
              >
                <span
                  aria-hidden="true"
                  className="mt-2 size-1.5 shrink-0 rounded-full bg-[var(--primary)]"
                />
                <span>{bullet}</span>
              </li>
            ))}
          </ul>
        ) : null}

        {section.afterBullets && section.afterBullets.length > 0 ? (
          <Paragraphs items={section.afterBullets} />
        ) : null}

        {section.note ? (
          <div className="mt-4 rounded-xl border border-[var(--primary)]/20 bg-[var(--primary-soft)]/40 px-4 py-3 text-sm leading-relaxed text-[var(--ink)]">
            {section.note}
          </div>
        ) : null}
      </div>
    </section>
  );
}
