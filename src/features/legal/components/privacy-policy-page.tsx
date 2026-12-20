import { getTranslations } from "@/i18n/server";

/**
 * Content is data-driven: the copy lives in the `legal` message namespace so
 * both locales stay in sync. The shape below documents what `t.raw("sections")`
 * is expected to return.
 */
type PolicySection = {
  id: string;
  title: string;
  paragraphs: string[];
  bullets?: string[];
  afterBullets?: string[];
};

function Paragraphs({
  items,
  className,
}: {
  items: string[];
  className?: string;
}) {
  return (
    <>
      {items.map((text) => (
        <p
          key={text}
          className={
            className ??
            "mt-3 text-sm leading-relaxed text-[var(--muted)] sm:text-[15px]"
          }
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

function PolicySectionBlock({ section }: { section: PolicySection }) {
  const titleId = `${section.id}-title`;

  return (
    <section
      aria-labelledby={titleId}
      className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 sm:p-6"
    >
      <h2
        id={titleId}
        className="text-lg font-bold tracking-tight text-[var(--ink)] sm:text-xl"
      >
        {section.title}
      </h2>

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
    </section>
  );
}

export async function PrivacyPolicyPage() {
  const t = await getTranslations("legal");
  const sections = t.raw("sections") as PolicySection[];
  const intro = t("intro")
    .split("\n\n")
    .map((part) => part.trim())
    .filter(Boolean);
  const closing = t.has("meta.closing") ? t("meta.closing") : null;

  return (
    <main
      id="top"
      className="app-theme min-h-[100dvh] bg-[var(--bg)] px-4 py-10 text-[var(--ink)] sm:px-6 sm:py-14 lg:px-8"
    >
      <div className="mx-auto w-full max-w-3xl">
        <header className="border-b border-[var(--line)] pb-8">
          <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-[var(--primary)]">
            Mandaozi
          </p>
          <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">
            {t("meta.title")}
          </h1>
          <p className="mt-2 text-sm text-[var(--muted)]">
            {t("meta.updatedLabel")}: {t("meta.updatedDate")}
          </p>
          <div className="mt-5 space-y-3">
            <Paragraphs
              items={intro}
              className="text-sm leading-relaxed text-[var(--muted)] sm:text-[15px]"
            />
          </div>
        </header>

        <div className="mt-6 space-y-4">
          {sections.map((section) => (
            <PolicySectionBlock key={section.id} section={section} />
          ))}
        </div>

        <footer className="mt-8 flex flex-col items-center gap-3 border-t border-[var(--line)] pt-6 text-center">
          {closing ? (
            <p className="text-xs text-[var(--muted)]">{closing}</p>
          ) : null}
          <a
            href="#top"
            className="rounded-xl px-4 py-2 text-sm font-semibold text-[var(--primary)] transition hover:bg-[var(--primary-soft)]"
          >
            {t("meta.backToTop")}
          </a>
        </footer>
      </div>
    </main>
  );
}
