type Props = {
  source: string;
};

export function CurriculumContent({ source }: Props) {
  if (!source.trim()) {
    return <p className="text-sm text-[var(--muted)]">Belum ada konten.</p>;
  }

  return (
    <article className="prose prose-sm max-w-none whitespace-pre-wrap text-[var(--ink)]">
      {source}
    </article>
  );
}
