"use client";

import { ArrowLeft, Play, RotateCcw, Volume2 } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "@/i18n/hooks";
import { Link } from "@/i18n/navigation";
import { getHanziService, presets, type HanziInfo, type HanziWriterHandle } from "@/lib/hanzi";
import { HSK1_CHARACTERS, HSK1_WORD_COUNT, type Hsk1Character } from "../data/hsk1-vocab";
import { isSpeechSupported, speakChinese, stopSpeech } from "../adapters/speech.web";

type WriterStatus = "idle" | "loading" | "ready" | "error";

const PAGE_SIZE = 60;

export function Hsk1WritingPage() {
  const t = useTranslation("dashboard");
  const [selected, setSelected] = useState<Hsk1Character>(HSK1_CHARACTERS[0]!);
  const [status, setStatus] = useState<WriterStatus>("idle");
  const [info, setInfo] = useState<HanziInfo | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [runId, setRunId] = useState(0);
  const [speechOk, setSpeechOk] = useState(false);
  const [query, setQuery] = useState("");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const writerRef = useRef<HanziWriterHandle | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return HSK1_CHARACTERS;
    return HSK1_CHARACTERS.filter((c) =>
      c.char.includes(q) ||
      c.sourceWord.includes(q) ||
      c.pinyin.toLowerCase().includes(q) ||
      c.meaningEn.toLowerCase().includes(q) ||
      c.meaningId.toLowerCase().includes(q),
    );
  }, [query]);

  const visible = filtered.slice(0, visibleCount);

  useEffect(() => {
    setSpeechOk(isSpeechSupported());
    return () => stopSpeech();
  }, []);

  useEffect(() => {
    void runId;
    const char = selected.char;
    const container = containerRef.current;
    if (!container) return;

    let cancelled = false;
    setStatus("loading");
    setError(null);
    container.innerHTML = "";

    const service = getHanziService();
    void (async () => {
      try {
        const [nextInfo, writer] = await Promise.all([
          service.describe(char),
          service.write(
            container,
            char,
            presets.animation({
              style: {
                showOutline: true,
                showCharacter: true,
                length: 260,
                padding: 20,
                radicalColor: "#2563eb",
              },
              animation: {
                autoAnimate: true,
                loopAnimate: false,
                strokeAnimationSpeed: 1,
                delayBetweenStrokes: 350,
              },
            }),
          ),
        ]);
        if (cancelled) {
          writer.destroy();
          return;
        }
        writerRef.current = writer;
        setInfo(nextInfo);
        setStatus("ready");
        writer.startAnimation();
      } catch (cause) {
        if (cancelled) return;
        setStatus("error");
        setError(cause instanceof Error ? cause.message : "Failed to load writer.");
      }
    })();

    return () => {
      cancelled = true;
      const w = writerRef.current;
      writerRef.current = null;
      if (w) w.destroy();
    };
  }, [selected.char, runId]);

  const handlePlay = useCallback(() => {
    writerRef.current?.startAnimation();
  }, []);

  const handleRestart = useCallback(() => {
    setRunId((v) => v + 1);
  }, []);

  const handleSelect = useCallback((item: Hsk1Character) => {
    setSelected(item);
    setRunId((v) => v + 1);
  }, []);

  const handleSpeak = useCallback(() => {
    speakChinese(selected.char);
  }, [selected.char]);

  return (
    <section className="max-w-[980px] mx-auto space-y-6">
      <div>
        <Link
          href="/dashboard/prep-test-mastery/hsk/hsk1"
          className="inline-flex items-center gap-2 text-sm font-medium text-[var(--muted)] hover:text-[var(--ink)]"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          {t("prepTestMasteryHsk1")}
        </Link>
        <p className="mt-3 text-sm text-[var(--muted)]">
          {t("prepTestMasteryHsk1")} · {t("prepTestMasteryWriting")}
        </p>
        <h1 className="text-[28px] font-black leading-tight mt-1">
          {t("prepTestMasteryWriting")}
        </h1>
        <p className="text-[var(--muted)] mt-1">{t("prepTestMasteryWritingDesc")}</p>
        <p className="mt-2 text-xs font-medium text-[var(--muted)]">
          HSK 3.0 Level 1 · {HSK1_WORD_COUNT} words
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)]">
        <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm text-[var(--muted)]">{t("prepTestMasteryMeaning")}</p>
              <p className="text-base font-semibold text-[var(--ink)]">
                {selected.meaningId}{" "}
                <span className="text-[var(--muted)] font-normal">({selected.meaningEn})</span>
              </p>
              <p className="mt-1 text-sm text-[var(--muted)]">
                {t("prepTestMasteryExample")}: <span className="text-[var(--ink)]">{selected.sourceWord}</span>
                {selected.sourceWord !== selected.char ? (
                  <span className="text-[var(--muted)]"> ({selected.sourcePinyin})</span>
                ) : null}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-5xl font-semibold text-[var(--ink)]">{selected.char}</span>
              <button
                type="button"
                onClick={handleSpeak}
                disabled={!speechOk}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--line)] text-[var(--muted)] hover:text-[var(--primary)] disabled:opacity-40"
                aria-label={t("prepTestMasteryPlayAudio")}
                title={t("prepTestMasteryPlayAudio")}
              >
                <Volume2 size={18} aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-[var(--line)] bg-[var(--bg)] p-3 flex items-center justify-center min-h-[300px]">
            {status === "error" ? (
              <p className="text-sm text-red-600">{error ?? "Error"}</p>
            ) : (
              <div ref={containerRef} className="flex items-center justify-center" />
            )}
          </div>

          {status === "loading" ? <p className="text-sm text-[var(--muted)]">Loading...</p> : null}

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handlePlay}
              disabled={status !== "ready"}
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[var(--line)] px-4 text-sm font-semibold text-[var(--ink)] hover:border-[var(--primary)] disabled:opacity-50"
            >
              <Play size={16} aria-hidden="true" />
              {t("prepTestMasteryStrokeOrder")}
            </button>
            <button
              type="button"
              onClick={handleRestart}
              disabled={status === "loading"}
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[var(--line)] px-4 text-sm font-semibold text-[var(--ink)] hover:border-[var(--primary)] disabled:opacity-50"
            >
              <RotateCcw size={16} aria-hidden="true" />
              {t("prepTestMasteryRestart")}
            </button>
          </div>

          <div className="text-sm text-[var(--muted)]">
            <span className="font-medium text-[var(--ink)]">Pinyin:</span> {info?.pinyin || selected.pinyin}
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-medium text-[var(--muted)]">
              {t("prepTestMasteryHsk1")} — {filtered.length} chars
            </p>
          </div>
          <input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setVisibleCount(PAGE_SIZE);
            }}
            placeholder="Search hanzi / pinyin / meaning..."
            className="w-full min-h-11 rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)] outline-none focus:border-[var(--primary)]"
          />
          <div className="grid grid-cols-5 sm:grid-cols-8 gap-2 max-h-[520px] overflow-auto pr-1">
            {visible.map((item) => {
              const active = item.char === selected.char && item.sourceWord === selected.sourceWord;
              return (
                <button
                  key={`${item.sourceWord}-${item.char}-${item.pinyin}`}
                  type="button"
                  onClick={() => handleSelect(item)}
                  className={`min-h-11 rounded-xl border px-2 py-2 text-lg font-semibold transition ${
                    active
                      ? "border-[var(--primary)] bg-[var(--primary)]/10 text-[var(--primary)]"
                      : "border-[var(--line)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--primary)]"
                  }`}
                  aria-pressed={active}
                  aria-label={`${item.char} ${item.pinyin}`}
                  title={`${item.pinyin} — ${item.meaningId}`}
                >
                  {item.char}
                </button>
              );
            })}
          </div>
          {visible.length < filtered.length ? (
            <button
              type="button"
              onClick={() => setVisibleCount((n) => n + PAGE_SIZE)}
              className="inline-flex min-h-10 items-center rounded-full border border-[var(--line)] px-4 text-sm font-medium hover:border-[var(--primary)]"
            >
              Show more ({filtered.length - visible.length})
            </button>
          ) : null}
        </div>
      </div>
    </section>
  );
}
