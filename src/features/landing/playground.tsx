"use client";

import {
  ArrowRight,
  BookOpen,
  Check,
  Ear,
  Eraser,
  PenLine,
  Play,
  Shuffle,
  Volume2,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Waves } from "@/components/theme";
import { WORDS } from "./data";

type Mode = "baca" | "dengar" | "tulis";

function speak(text: string) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "zh-CN";
    u.rate = 0.82;
    window.speechSynthesis.speak(u);
  } catch {
    /* suara tidak tersedia */
  }
}

function Baca() {
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [known, setKnown] = useState<Set<number>>(new Set());
  const word = WORDS[idx];
  const go = (next: number) => {
    setFlipped(false);
    setIdx((next + WORDS.length) % WORDS.length);
  };

  return (
    <div>
      <div className="mx-auto max-w-md [perspective:900px]">
        <button
          type="button"
          onClick={() => setFlipped((f) => !f)}
          aria-label={
            flipped ? "Tutup kartu" : "Balik kartu untuk melihat arti"
          }
          className="relative block h-64 w-full text-left sm:h-72"
        >
          <span
            className="block h-full w-full transition-transform duration-500 [transform-style:preserve-3d]"
            style={{ transform: flipped ? "rotateY(180deg)" : "none" }}
          >
            <span className="absolute inset-0 flex flex-col items-center justify-center rounded-[28px] border-2 border-[var(--line)] bg-[var(--surface)] p-6 shadow-[0_18px_40px_var(--shadow-tint)] [backface-visibility:hidden]">
              <span className="hanzi-display text-[clamp(3.4rem,14vw,5.5rem)] font-bold leading-none">
                {word.hanzi}
              </span>
              <span className="mt-4 rounded-full bg-[var(--surface2)] px-4 py-1 text-sm font-bold text-[var(--gold-ink)]">
                Ketuk untuk membalik
              </span>
            </span>
            <span className="absolute inset-0 flex flex-col items-center justify-center rounded-[28px] bg-[var(--red)] p-6 text-center text-white shadow-[0_18px_40px_var(--shadow-tint)] [backface-visibility:hidden] [transform:rotateY(180deg)]">
              <span className="text-2xl font-extrabold">{word.pinyin}</span>
              <span className="mt-1 text-lg font-semibold text-white/90">
                {word.arti}
              </span>
              <span className="hanzi-display mt-5 text-xl">{word.contoh}</span>
              <span className="mt-1 text-sm text-white/85">
                {word.contohArti}
              </span>
            </span>
          </span>
        </button>
      </div>
      <div className="mx-auto mt-5 grid w-full max-w-md grid-cols-2 gap-2 min-[640px]:flex min-[640px]:w-auto min-[640px]:max-w-none min-[640px]:flex-wrap min-[640px]:items-center min-[640px]:justify-center">
        <button
          type="button"
          onClick={() => go(idx - 1)}
          className="rounded-full border-2 border-[var(--line)] bg-[var(--surface)] px-4 py-2.5 text-sm font-bold"
        >
          ← Sebelumnya
        </button>
        <button
          type="button"
          onClick={() => speak(word.hanzi)}
          className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[var(--gold)] px-4 py-2.5 text-sm font-extrabold text-[var(--gold-on)]"
        >
          <Volume2 size={16} /> Dengarkan
        </button>
        <button
          type="button"
          onClick={() => {
            setKnown((s) => new Set(s).add(idx));
            go(idx + 1);
          }}
          className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[var(--teal)] px-4 py-2.5 text-sm font-extrabold text-white"
        >
          <Check size={16} /> Sudah hafal
        </button>
        <button
          type="button"
          onClick={() => go(idx + 1)}
          className="rounded-full border-2 border-[var(--line)] bg-[var(--surface)] px-4 py-2.5 text-sm font-bold"
        >
          Berikutnya →
        </button>
        <button
          type="button"
          onClick={() => go(Math.floor(Math.random() * WORDS.length))}
          className="col-span-2 inline-flex items-center justify-center gap-1.5 rounded-full border-2 border-[var(--line)] bg-[var(--surface)] px-4 py-2.5 text-sm font-bold min-[640px]:col-auto"
        >
          <Shuffle size={15} /> Acak
        </button>
      </div>
      <p className="mt-4 text-center text-sm font-semibold text-[var(--muted)]">
        Kartu {idx + 1} dari {WORDS.length} · {known.size} ditandai hafal
      </p>
      <div className="mx-auto mt-2 flex max-w-md gap-1.5">
        {WORDS.map((w, i) => (
          <button
            key={w.hanzi}
            type="button"
            aria-label={`Ke kartu ${w.hanzi}`}
            onClick={() => go(i)}
            className={`h-2.5 flex-1 rounded-full ${i === idx ? "bg-[var(--red)]" : known.has(i) ? "bg-[var(--teal)]" : "bg-[var(--line)]"}`}
          />
        ))}
      </div>
    </div>
  );
}

function Dengar() {
  const [round, setRound] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const quiz = useMemo(() => {
    const answer = WORDS[(round * 3 + 1) % WORDS.length];
    const others = WORDS.filter((w) => w.hanzi !== answer.hanzi);
    const opts = [
      answer,
      others[(round * 2) % others.length],
      others[(round * 2 + 3) % others.length],
    ];
    return {
      answer,
      opts: opts.sort(
        (a, b) =>
          ((a.hanzi.charCodeAt(0) + round) % 3) -
          ((b.hanzi.charCodeAt(0) + round) % 3),
      ),
    };
  }, [round]);

  const pick = (arti: string) => {
    if (picked) return;
    setPicked(arti);
    if (arti === quiz.answer.arti) setScore((s) => s + 1);
  };

  return (
    <div className="mx-auto max-w-md text-center">
      <button
        type="button"
        onClick={() => speak(quiz.answer.hanzi)}
        className="animate-ref-pop mx-auto flex h-28 w-28 items-center justify-center rounded-full bg-[var(--red)] text-white shadow-[0_16px_36px_var(--shadow-tint)] transition hover:scale-105"
        aria-label="Putar suara Mandarin"
      >
        <Play size={44} fill="currentColor" />
      </button>
      <p className="mt-4 font-bold">Dengarkan, lalu pilih artinya</p>
      <p className="text-sm text-[var(--muted)]">
        Skor kamu: {score} · Ronde {round + 1}
      </p>
      <div className="mt-5 grid gap-2.5">
        {quiz.opts.map((o) => {
          const state = !picked
            ? ""
            : o.arti === quiz.answer.arti
              ? "correct"
              : o.arti === picked
                ? "wrong"
                : "dim";
          return (
            <button
              key={o.arti}
              type="button"
              onClick={() => pick(o.arti)}
              className={`flex items-center justify-between rounded-2xl border-2 px-5 py-3.5 text-left font-bold transition ${
                state === "correct"
                  ? "border-[var(--teal)] bg-[var(--teal)] text-white"
                  : state === "wrong"
                    ? "border-[var(--red)] bg-[var(--red)] text-white"
                    : state === "dim"
                      ? "border-[var(--line)] bg-[var(--surface)] opacity-50"
                      : "border-[var(--line)] bg-[var(--surface)] hover:border-[var(--gold)]"
              }`}
            >
              <span>{o.arti}</span>
              {state === "correct" && <Check size={18} />}
              {state === "wrong" && <X size={18} />}
            </button>
          );
        })}
      </div>
      {picked && (
        <div className="animate-ref-pop mt-5 rounded-2xl bg-[var(--surface2)] p-4">
          <p className="font-bold">
            {picked === quiz.answer.arti
              ? "Betul! 🎉"
              : "Belum tepat, tidak apa-apa."}
          </p>
          <p className="mt-1">
            <span className="hanzi-display text-2xl font-bold">
              {quiz.answer.hanzi}
            </span>{" "}
            <span className="font-bold text-[var(--gold-ink)]">
              {quiz.answer.pinyin}
            </span>{" "}
            — {quiz.answer.arti}
          </p>
          <button
            type="button"
            onClick={() => {
              setPicked(null);
              setRound((r) => r + 1);
            }}
            className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[var(--red)] px-5 py-2.5 text-sm font-extrabold text-white"
          >
            Soal berikutnya <ArrowRight size={16} />
          </button>
        </div>
      )}
    </div>
  );
}

function Tulis() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const [idx, setIdx] = useState(6);
  const [showGuide, setShowGuide] = useState(true);
  const [strokes, setStrokes] = useState(0);
  const word = WORDS[idx];
  const char = word.hanzi[0];

  const pos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const c = canvasRef.current;
    if (!c) return { x: 0, y: 0 };
    const r = c.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) / r.width) * c.width,
      y: ((e.clientY - r.top) / r.height) * c.height,
    };
  };

  const start = (e: React.PointerEvent<HTMLCanvasElement>) => {
    drawing.current = true;
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    const p = pos(e);
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    setStrokes((s) => s + 1);
  };

  const move = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current) return;
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    const p = pos(e);
    ctx.strokeStyle =
      getComputedStyle(document.documentElement)
        .getPropertyValue("--red")
        .trim() || "#E63A2E";
    ctx.lineWidth = 13;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
  };

  const clear = () => {
    const c = canvasRef.current;
    if (!c) return;
    c.getContext("2d")?.clearRect(0, 0, c.width, c.height);
    setStrokes(0);
  };

  // Reset canvas when switching character.
  // biome-ignore lint/correctness/useExhaustiveDependencies: intentional reset on idx change
  useEffect(() => {
    clear();
  }, [idx]);

  return (
    <div className="mx-auto max-w-md">
      <div className="flex flex-wrap justify-center gap-2">
        {WORDS.map((w, i) => (
          <button
            key={w.hanzi}
            type="button"
            onClick={() => setIdx(i)}
            className={`hanzi-display rounded-xl px-3 py-1.5 text-lg font-bold ${i === idx ? "bg-[var(--red)] text-white" : "border-2 border-[var(--line)] bg-[var(--surface)]"}`}
          >
            {w.hanzi[0]}
          </button>
        ))}
      </div>
      <div className="relative mx-auto mt-5 aspect-square w-full max-w-[340px] overflow-hidden rounded-[28px] border-2 border-[var(--line)] bg-[var(--surface)] shadow-[0_18px_40px_var(--shadow-tint)]">
        <svg className="absolute inset-0 h-full w-full" aria-hidden="true">
          <line
            x1="50%"
            y1="0"
            x2="50%"
            y2="100%"
            stroke="var(--line)"
            strokeDasharray="6 6"
          />
          <line
            x1="0"
            y1="50%"
            x2="100%"
            y2="50%"
            stroke="var(--line)"
            strokeDasharray="6 6"
          />
          <line
            x1="0"
            y1="0"
            x2="100%"
            y2="100%"
            stroke="var(--line)"
            strokeDasharray="6 6"
            opacity=".6"
          />
          <line
            x1="100%"
            y1="0"
            x2="0"
            y2="100%"
            stroke="var(--line)"
            strokeDasharray="6 6"
            opacity=".6"
          />
        </svg>
        {showGuide && (
          <span className="hanzi-display pointer-events-none absolute inset-0 flex items-center justify-center text-[11rem] font-bold leading-none text-[var(--ink)] opacity-[0.13]">
            {char}
          </span>
        )}
        <canvas
          ref={canvasRef}
          width={680}
          height={680}
          className="trace absolute inset-0 h-full w-full"
          onPointerDown={start}
          onPointerMove={move}
          onPointerUp={() => {
            drawing.current = false;
          }}
          onPointerCancel={() => {
            drawing.current = false;
          }}
          aria-label={`Area menulis hanzi ${char}`}
        />
      </div>
      <p className="mt-4 text-center">
        <span className="hanzi-display text-xl font-bold">{word.hanzi}</span>{" "}
        <span className="font-bold text-[var(--gold-ink)]">{word.pinyin}</span>{" "}
        — {word.arti}
        <span className="block text-sm text-[var(--muted)]">
          {strokes === 0
            ? "Gambar mengikuti bayangan hanzi di atas."
            : `${strokes} goresan — lanjutkan!`}
        </span>
      </p>
      <div className="mx-auto mt-3 flex w-full max-w-md flex-col gap-2 min-[560px]:w-auto min-[560px]:max-w-none min-[560px]:flex-row min-[560px]:flex-wrap min-[560px]:justify-center">
        <button
          type="button"
          onClick={clear}
          className="inline-flex items-center justify-center gap-1.5 rounded-full border-2 border-[var(--line)] bg-[var(--surface)] px-4 py-2.5 text-sm font-bold"
        >
          <Eraser size={15} /> Hapus
        </button>
        <button
          type="button"
          onClick={() => setShowGuide((g) => !g)}
          className="rounded-full border-2 border-[var(--line)] bg-[var(--surface)] px-4 py-2.5 text-sm font-bold"
        >
          {showGuide ? "Sembunyikan panduan" : "Tampilkan panduan"}
        </button>
        <button
          type="button"
          onClick={() => speak(word.hanzi)}
          className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[var(--gold)] px-4 py-2.5 text-sm font-extrabold text-[var(--gold-on)]"
        >
          <Volume2 size={15} /> Bunyinya
        </button>
      </div>
    </div>
  );
}

const MODES: {
  id: Mode;
  icon: typeof BookOpen;
  label: string;
  hanzi: string;
}[] = [
  { id: "baca", icon: BookOpen, label: "Baca", hanzi: "读" },
  { id: "dengar", icon: Ear, label: "Dengar", hanzi: "听" },
  { id: "tulis", icon: PenLine, label: "Tulis", hanzi: "写" },
];

export function LandingPlayground() {
  const [mode, setMode] = useState<Mode>("baca");
  return (
    <section id="playground" className="relative bg-[var(--bg2)]">
      <Waves flip />
      <div className="relative mx-auto max-w-4xl px-4 py-14 sm:px-6 sm:py-20">
        <div className="text-center">
          <span className="hanzi-display inline-block -rotate-3 rounded-2xl bg-[var(--red)] px-4 py-1.5 text-lg font-bold text-white shadow-[0_10px_24px_var(--shadow-tint)]">
            练一练
          </span>
          <h2 className="font-display mt-5 text-[clamp(2rem,6vw,3.2rem)] font-extrabold leading-tight">
            Playground
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-[var(--muted)]">
            Demo interaktif untuk latihan menulis, membaca, dan mendengar Hanzi.
            Langsung coba —{" "}
            <strong className="text-[var(--ink)]">tanpa perlu daftar</strong>.
          </p>
        </div>
        <div
          className="mx-auto mt-9 flex max-w-lg rounded-full border-2 border-[var(--line)] bg-[var(--surface)] p-1.5"
          role="tablist"
          aria-label="Mode latihan"
        >
          {MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              role="tab"
              aria-selected={mode === m.id}
              onClick={() => setMode(m.id)}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-full px-2 py-2.5 text-sm font-extrabold transition ${
                mode === m.id
                  ? "bg-[var(--red)] text-white shadow-[0_8px_20px_var(--shadow-tint)]"
                  : "text-[var(--muted)] hover:text-[var(--ink)]"
              }`}
            >
              <m.icon size={16} />
              <span className="hidden min-[420px]:inline">{m.label}</span>
              <span className="hanzi-display min-[420px]:hidden">
                {m.hanzi}
              </span>
            </button>
          ))}
        </div>
        <div key={mode} className="animate-ref-pop mt-9">
          {mode === "baca" && <Baca />}
          {mode === "dengar" && <Dengar />}
          {mode === "tulis" && <Tulis />}
        </div>
      </div>
      <Waves />
    </section>
  );
}
