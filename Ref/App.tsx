import { useEffect, useMemo, useRef, useState } from "react";
import {
  Apple, ArrowRight, AtSign, BookOpen, Building2, CalendarDays, Check, ChevronDown, ChevronLeft, ChevronRight,
  Clock, Compass, Download, Ear, Eraser, Facebook, Flame,
  Gamepad2, Globe2, GraduationCap, Headphones, Heart, Home, Info, Instagram, Landmark, Languages, LayoutDashboard, Lock, LogIn, Mail, Map, MapPin,
  Menu, MessageCircle, Moon, MoreHorizontal, Music2, PenLine, Phone, Play, ScrollText, Send, Settings, Shuffle, Smartphone, Sparkles, Store, Sun, Sunrise,
  Target, Trophy, User, UserPlus, Users, Volume2, X,
} from "lucide-react";
import { createClient, SdkRequestError } from "@app/sdk";
import { api, type LearningDay, type WishlistEntry } from "./api";
import "./index.css";

const client = createClient(api);

/* ---------- data ---------- */
type Word = { hanzi: string; pinyin: string; arti: string; contoh: string; contohArti: string };
const WORDS: Word[] = [
  { hanzi: "你好", pinyin: "nǐ hǎo", arti: "Halo", contoh: "你好，我是小明。", contohArti: "Halo, saya Xiaoming." },
  { hanzi: "谢谢", pinyin: "xièxie", arti: "Terima kasih", contoh: "谢谢你的帮助。", contohArti: "Terima kasih atas bantuanmu." },
  { hanzi: "学习", pinyin: "xuéxí", arti: "Belajar", contoh: "我喜欢学习中文。", contohArti: "Saya suka belajar bahasa Mandarin." },
  { hanzi: "朋友", pinyin: "péngyou", arti: "Teman", contoh: "他是我的朋友。", contohArti: "Dia adalah teman saya." },
  { hanzi: "老师", pinyin: "lǎoshī", arti: "Guru", contoh: "老师好！", contohArti: "Halo, Guru!" },
  { hanzi: "水", pinyin: "shuǐ", arti: "Air", contoh: "我想喝水。", contohArti: "Saya ingin minum air." },
  { hanzi: "爱", pinyin: "ài", arti: "Cinta / sayang", contoh: "我爱你。", contohArti: "Aku sayang kamu." },
  { hanzi: "中国", pinyin: "Zhōngguó", arti: "Tiongkok", contoh: "我想去中国。", contohArti: "Saya ingin pergi ke Tiongkok." },
];

const WHY = [
  { icon: Compass, hanzi: "始", title: "Tahu harus mulai dari mana", text: "Jalur belajar tersusun dari fondasi. Kamu tidak perlu menebak materi apa yang harus dipelajari hari ini." },
  { icon: BookOpen, hanzi: "懂", title: "Materi lebih mudah dipahami", text: "Hanzi, pinyin, dan nada dijelaskan bertahap dengan contoh yang dekat dengan keseharian." },
  { icon: Flame, hanzi: "恒", title: "Membangun kebiasaan konsisten", text: "Target harian kecil, streak, dan pengingat progres membuat belajar terasa ringan untuk diulang." },
  { icon: Target, hanzi: "的", title: "Setiap latihan punya tujuan", text: "Tidak asal mengerjakan soal — tiap sesi melatih keterampilan tertentu dan hasilnya terlihat." },
];

const TRACKS = [
  { name: "Hanzi Foundation", hanzi: "汉字", desc: "Kenali komponen dan pola goresan, bukan sekadar menghafal bentuk.", pct: 72, color: "var(--red)" },
  { name: "Pinyin & Tones", hanzi: "拼音", desc: "Latih empat nada sampai telinga dan lidahmu kompak.", pct: 58, color: "var(--gold)" },
  { name: "Vocabulary Practice", hanzi: "词汇", desc: "Kosakata yang muncul lagi di waktu yang tepat, sebelum sempat lupa.", pct: 84, color: "var(--teal)" },
];

const COMMUNITY = [
  { hanzi: "论", title: "Diskusi pembelajaran", text: "Tanya nada yang membingungkan, bahas kalimat yang baru kamu temui." },
  { hanzi: "漫", title: "Bahas donghua", text: "Ngobrol soal donghua favorit sambil menangkap kosakata barunya." },
  { hanzi: "友", title: "Cari teman satu minat", text: "Temukan partner latihan yang ritme belajarnya mirip denganmu." },
  { hanzi: "庆", title: "Rayakan pencapaian kecil", text: "Streak seminggu atau hanzi pertama yang lancar ditulis — semua layak dirayakan." },
];

const FAQ = [
  { q: "Apakah bisa mulai belajar lewat web secara gratis?", a: "Bisa. Kamu dapat mulai belajar lewat web tanpa biaya, termasuk mencoba Playground untuk latihan menulis, membaca, dan mendengar Hanzi tanpa perlu mendaftar." },
  { q: "Apakah saya perlu menginstal aplikasi?", a: "Tidak perlu. Pengalaman web Mandaozi dirancang mobile-first sehingga nyaman dibuka dari layar kecil maupun desktop. Aplikasi mobile untuk iOS dan Android sedang disiapkan dan akan segera hadir — sementara itu, mulai dari web saja." },
  { q: "Bagaimana cara bergabung ke kelas online via Zoom?", a: "Kelas live Mandaozi diadakan lewat Zoom. Setelah kamu ikut intensive class, link kelasnya akan dibagikan ke akunmu — cukup ketuk link-nya dari HP atau laptop, tanpa perlu instal apa pun selain aplikasi Zoom." },
  { q: "Saya benar-benar pemula. Mulai dari mana?", a: "Mulai dari Hanzi Foundation dan Pinyin & Tones. Jalurnya tersusun bertahap, jadi kamu selalu tahu langkah berikutnya dan bisa melihat progresmu dengan jelas." },
  { q: "Apa itu Playground?", a: "Playground adalah demo interaktif yang bisa langsung dicoba di halaman ini — latihan membaca kartu Hanzi, mendengar dan menebak arti, serta menulis goresan. Tanpa daftar, tanpa instal." },
  { q: "Saya belum tahu level saya. Harus pilih yang mana?", a: "Pilih saja yang paling mirip kondisimu sekarang di halaman kursus, atau pilih opsi belum tahu — instructor akan membantumu menyesuaikan dari sana. Tidak ada pilihan yang salah." },
];

const COURSES = [
  { id: "pemula", level: "Pemula", name: "Hanzi & Pinyin Dasar", hanzi: "入门", color: "var(--red)",
    desc: "Mulai dari nol bareng instructor: pelafalan, empat nada, dan hanzi pertama yang benar-benar kamu kuasai.",
    cocok: ["Baru pertama kali belajar Mandarin", "Hanzi masih terasa asing", "Ingin fondasi nada yang benar sejak awal"],
    contoh: { hanzi: "你好，我想学中文。", pinyin: "Nǐ hǎo, wǒ xiǎng xué Zhōngwén.", arti: "Halo, saya ingin belajar bahasa Mandarin." } },
  { id: "dasar", level: "Dasar", name: "Percakapan Sehari-hari", hanzi: "基础", color: "var(--gold-ink)",
    desc: "Sapa, belanja, pesan makanan, dan tanya arah — langsung praktik bareng instructor dan teman sekelas.",
    cocok: ["Sudah kenal sapaan dan kata dasar", "Ingin berani ngobrol hal sehari-hari", "Nada masih sering ketuker"],
    contoh: { hanzi: "我想点一碗面。", pinyin: "Wǒ xiǎng diǎn yì wǎn miàn.", arti: "Saya ingin pesan semangkuk mi." } },
  { id: "menengah", level: "Menengah", name: "Cerita & Ekspresi", hanzi: "进阶", color: "var(--teal)",
    desc: "Ceritakan harimu, sampaikan opini, dan pahami donghua makin banyak tanpa mengandalkan subtitle.",
    cocok: ["Sudah bisa kalimat sederhana", "Ingin cerita dan sampaikan pendapat", "Ingin paham donghua makin banyak"],
    contoh: { hanzi: "我觉得这个故事很有意思。", pinyin: "Wǒ juéde zhège gùshi hěn yǒu yìsi.", arti: "Menurutku cerita ini sangat menarik." } },
];

/* ---------- decorations ---------- */
function Lantern({ className = "", delay = "0s", small = false }: { className?: string; delay?: string; small?: boolean }) {
  const w = small ? 44 : 64;
  return (
    <svg width={w} height={w * 1.5} viewBox="0 0 64 96" className={`animate-sway ${className}`} style={{ animationDelay: delay }} aria-hidden="true">
      <line x1="32" y1="0" x2="32" y2="14" stroke="var(--gold)" strokeWidth="2" />
      <rect x="24" y="14" width="16" height="5" rx="2" fill="var(--gold)" />
      <ellipse cx="32" cy="42" rx="31" ry="28" fill="var(--gold)" className="glow-dark" />
      <ellipse cx="32" cy="42" rx="26" ry="23" fill="var(--red)" />
      <ellipse cx="32" cy="42" rx="16" ry="23" fill="none" stroke="rgba(255,255,255,.35)" strokeWidth="1.5" />
      <ellipse cx="32" cy="42" rx="6" ry="23" fill="none" stroke="rgba(255,255,255,.35)" strokeWidth="1.5" />
      <text x="32" y="50" textAnchor="middle" fontSize="17" fontWeight="700" fill="#FFE9A8" className="hanzi">福</text>
      <rect x="24" y="65" width="16" height="5" rx="2" fill="var(--gold)" />
      <line x1="32" y1="70" x2="32" y2="82" stroke="var(--gold)" strokeWidth="2" />
      <path d="M27 82 h10 l-2 12 h-6 z" fill="var(--gold)" />
    </svg>
  );
}

function Cloud({ className = "", style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 120 44" className={className} style={style} aria-hidden="true" fill="none" stroke="var(--gold)" strokeWidth="3" strokeLinecap="round">
      <path d="M14 36 a12 12 0 1 1 10-20 a16 16 0 0 1 28-6 a13 13 0 0 1 20 4 a11 11 0 0 1 12 22" opacity=".65" />
      <path d="M30 36 h58" opacity=".65" />
    </svg>
  );
}

function Pagoda({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 220" className={className} aria-hidden="true" fill="var(--red)">
      <rect x="97" y="6" width="6" height="22" rx="3" />
      <circle cx="100" cy="6" r="5" />
      {[0, 1, 2].map((i) => {
        const y = 34 + i * 56, w = 58 + i * 34;
        return (
          <g key={i}>
            <path d={`M${100 - w} ${y + 22} Q100 ${y - 8} ${100 + w} ${y + 22} L${100 + w - 14} ${y + 22} L${100 - w + 14} ${y + 22} Z`} />
            <rect x={100 - w + 24} y={y + 22} width={(w - 24) * 2} height="30" opacity=".85" />
          </g>
        );
      })}
      <rect x="88" y="196" width="24" height="24" />
    </svg>
  );
}

function Waves({ flip = false }: { flip?: boolean }) {
  return (
    <svg viewBox="0 0 1440 90" preserveAspectRatio="none" className="block h-[54px] w-full sm:h-[78px]" style={flip ? { transform: "scaleY(-1)" } : undefined} aria-hidden="true">
      <path d="M0 55 Q90 15 180 55 T360 55 T540 55 T720 55 T900 55 T1080 55 T1260 55 T1440 55 V90 H0 Z" fill="var(--red)" opacity=".18" />
      <path d="M0 68 Q90 32 180 68 T360 68 T540 68 T720 68 T900 68 T1080 68 T1260 68 T1440 68 V90 H0 Z" fill="var(--red)" />
      {Array.from({ length: 12 }).map((_, i) => (
        <circle key={i} cx={60 + i * 120} cy="80" r="4" fill="var(--bg)" opacity=".55" />
      ))}
    </svg>
  );
}

function Marquee() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    let x = 0;
    const step = () => {
      x += 0.7;
      const half = el.scrollWidth / 2;
      if (half > 0 && x >= half) x = 0;
      el.scrollLeft = x;
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, []);
  return (
    <div ref={ref} aria-hidden="true"
      className="overflow-x-auto bg-[var(--red)] py-3 text-white [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <div className="flex w-max gap-8 whitespace-nowrap font-extrabold">
        {[0, 1].map((n) => (
          <span key={n} className="flex gap-8">
            {WORDS.concat(WORDS).map((w, i) => (
              <span key={i} className="flex items-center gap-8">
                <span><span className="hanzi text-lg">{w.hanzi}</span> {w.pinyin} · {w.arti}</span>
                <span className="text-[var(--gold)]">✦</span>
              </span>
            ))}
          </span>
        ))}
      </div>
    </div>
  );
}

function speak(text: string) {
  try {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "zh-CN";
    u.rate = 0.8;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
  } catch { /* suara tidak tersedia */ }
}

function StoreButtons({ center = true }: { center?: boolean }) {
  const [showNote, setShowNote] = useState(false);
  const stores = [
    { icon: Play, top: "Segera hadir di", name: "Google Play" },
    { icon: Apple, top: "Unduh di", name: "App Store" },
  ];
  return (
    <div>
      <div className={`grid grid-cols-1 gap-x-3 gap-y-4 min-[560px]:grid-cols-2 ${center ? "mx-auto w-full max-w-md" : "w-full max-w-md"}`}>
        {stores.map((s) => (
          <button key={s.name} type="button" onClick={() => setShowNote(true)}
            aria-label={`${s.name} — segera hadir`}
            className="relative flex w-full items-center justify-center gap-3 rounded-2xl border-2 border-[var(--line)] bg-[#1A1A1A] px-5 py-3 text-left text-white shadow-[0_14px_30px_var(--shadow)] transition hover:-translate-y-0.5">
            <s.icon size={26} fill="currentColor" className="shrink-0" />
            <span>
              <span className="block text-[10px] font-bold uppercase tracking-wide text-white/70">{s.top}</span>
              <span className="font-display block text-lg font-extrabold leading-tight">{s.name}</span>
            </span>
            <span className="absolute -right-2 -top-2.5 rotate-3 rounded-full bg-[var(--gold)] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-[#3A2700] shadow">
              Coming soon
            </span>
          </button>
        ))}
      </div>
      {showNote && (
        <p className={`animate-pop mt-4 max-w-md rounded-2xl border-2 border-dashed border-[var(--gold)] bg-[var(--surface)] px-4 py-2.5 text-sm font-bold text-[var(--muted)] ${center ? "mx-auto text-center" : ""}`}>
          Aplikasi Mandaozi lagi disiapkan.{" "}
          <a href="#newsletter" className="font-extrabold text-[var(--red)] underline">Daftar email</a>{" "}
          biar jadi yang pertama tahu saat rilis!
        </p>
      )}
    </div>
  );
}

/* ---------- playground ---------- */
type Mode = "baca" | "dengar" | "tulis";

function Baca() {
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [known, setKnown] = useState<Set<number>>(new Set());
  const word = WORDS[idx];
  const go = (next: number) => { setFlipped(false); setIdx((next + WORDS.length) % WORDS.length); };
  return (
    <div>
      <div className="mx-auto max-w-md [perspective:900px]">
        <button type="button" onClick={() => setFlipped((f) => !f)} aria-label={flipped ? "Tutup kartu" : "Balik kartu untuk melihat arti"}
          className="relative block h-64 w-full text-left sm:h-72">
          <span className="flip-inner block h-full w-full" style={{ transform: flipped ? "rotateY(180deg)" : "none" }}>
            <span className="flip-face flex flex-col items-center justify-center rounded-[28px] border-2 border-[var(--line)] bg-[var(--surface)] p-6 shadow-[0_18px_40px_var(--shadow)]">
              <span className="hanzi text-[clamp(3.4rem,14vw,5.5rem)] font-bold leading-none">{word.hanzi}</span>
              <span className="mt-4 rounded-full bg-[var(--surface2)] px-4 py-1 text-sm font-bold text-[var(--gold-ink)]">Ketuk untuk membalik</span>
            </span>
            <span className="flip-face flip-back flex flex-col items-center justify-center rounded-[28px] bg-[var(--red)] p-6 text-center text-white shadow-[0_18px_40px_var(--shadow)]">
              <span className="text-2xl font-extrabold">{word.pinyin}</span>
              <span className="mt-1 text-lg font-semibold text-white/90">{word.arti}</span>
              <span className="hanzi mt-5 text-xl">{word.contoh}</span>
              <span className="mt-1 text-sm text-white/85">{word.contohArti}</span>
            </span>
          </span>
        </button>
      </div>
      <div className="mx-auto mt-5 grid w-full max-w-md grid-cols-2 gap-2 min-[640px]:flex min-[640px]:w-auto min-[640px]:max-w-none min-[640px]:flex-wrap min-[640px]:items-center min-[640px]:justify-center">
        <button type="button" onClick={() => go(idx - 1)} className="rounded-full border-2 border-[var(--line)] bg-[var(--surface)] px-4 py-2.5 text-sm font-bold">← Sebelumnya</button>
        <button type="button" onClick={() => speak(word.hanzi)} className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[var(--gold)] px-4 py-2.5 text-sm font-extrabold text-[#3A2700]">
          <Volume2 size={16} /> Dengarkan
        </button>
        <button type="button" onClick={() => { setKnown((s) => new Set(s).add(idx)); go(idx + 1); }}
          className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[var(--teal)] px-4 py-2.5 text-sm font-extrabold text-white">
          <Check size={16} /> Sudah hafal
        </button>
        <button type="button" onClick={() => go(idx + 1)} className="rounded-full border-2 border-[var(--line)] bg-[var(--surface)] px-4 py-2.5 text-sm font-bold">Berikutnya →</button>
        <button type="button" onClick={() => go(Math.floor(Math.random() * WORDS.length))} className="col-span-2 inline-flex items-center justify-center gap-1.5 rounded-full border-2 border-[var(--line)] bg-[var(--surface)] px-4 py-2.5 text-sm font-bold min-[640px]:col-auto">
          <Shuffle size={15} /> Acak
        </button>
      </div>
      <p className="mt-4 text-center text-sm font-semibold text-[var(--muted)]">
        Kartu {idx + 1} dari {WORDS.length} · {known.size} ditandai hafal
      </p>
      <div className="mx-auto mt-2 flex max-w-md gap-1.5">
        {WORDS.map((w, i) => (
          <button key={w.hanzi} type="button" aria-label={`Ke kartu ${w.hanzi}`} onClick={() => go(i)}
            className={`h-2.5 flex-1 rounded-full ${i === idx ? "bg-[var(--red)]" : known.has(i) ? "bg-[var(--teal)]" : "bg-[var(--line)]"}`} />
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
    const opts = [answer, others[(round * 2) % others.length], others[(round * 2 + 3) % others.length]];
    return { answer, opts: opts.sort((a, b) => (a.hanzi.charCodeAt(0) + round) % 3 - (b.hanzi.charCodeAt(0) + round) % 3) };
  }, [round]);
  const pick = (arti: string) => {
    if (picked) return;
    setPicked(arti);
    if (arti === quiz.answer.arti) setScore((s) => s + 1);
  };
  return (
    <div className="mx-auto max-w-md text-center">
      <button type="button" onClick={() => speak(quiz.answer.hanzi)}
        className="animate-pop mx-auto flex h-28 w-28 items-center justify-center rounded-full bg-[var(--red)] text-white shadow-[0_16px_36px_var(--shadow)] transition hover:scale-105" aria-label="Putar suara Mandarin">
        <Play size={44} fill="currentColor" />
      </button>
      <p className="mt-4 font-bold">Dengarkan, lalu pilih artinya</p>
      <p className="text-sm text-[var(--muted)]">Skor kamu: {score} · Ronde {round + 1}</p>
      <div className="mt-5 grid gap-2.5">
        {quiz.opts.map((o) => {
          const state = !picked ? "" : o.arti === quiz.answer.arti ? "correct" : o.arti === picked ? "wrong" : "dim";
          return (
            <button key={o.arti} type="button" onClick={() => pick(o.arti)}
              className={`flex items-center justify-between rounded-2xl border-2 px-5 py-3.5 text-left font-bold transition ${
                state === "correct" ? "border-[var(--teal)] bg-[var(--teal)] text-white"
                : state === "wrong" ? "border-[var(--red)] bg-[var(--red)] text-white"
                : state === "dim" ? "border-[var(--line)] bg-[var(--surface)] opacity-50"
                : "border-[var(--line)] bg-[var(--surface)] hover:border-[var(--gold)]"}`}>
              <span>{o.arti}</span>
              {state === "correct" && <Check size={18} />}
              {state === "wrong" && <X size={18} />}
            </button>
          );
        })}
      </div>
      {picked && (
        <div className="animate-pop mt-5 rounded-2xl bg-[var(--surface2)] p-4">
          <p className="font-bold">{picked === quiz.answer.arti ? "Betul! 🎉" : "Belum tepat, tidak apa-apa."}</p>
          <p className="mt-1"><span className="hanzi text-2xl font-bold">{quiz.answer.hanzi}</span>{" "}
            <span className="font-bold text-[var(--gold-ink)]">{quiz.answer.pinyin}</span> — {quiz.answer.arti}</p>
          <button type="button" onClick={() => { setPicked(null); setRound((r) => r + 1); }}
            className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[var(--red)] px-5 py-2.5 text-sm font-extrabold text-white">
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
  const [idx, setIdx] = useState(6); // 爱
  const [showGuide, setShowGuide] = useState(true);
  const [strokes, setStrokes] = useState(0);
  const word = WORDS[idx];
  const char = word.hanzi[0];

  const pos = (e: React.PointerEvent) => {
    const c = canvasRef.current!;
    const r = c.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * c.width, y: ((e.clientY - r.top) / r.height) * c.height };
  };
  const start = (e: React.PointerEvent) => {
    drawing.current = true;
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    const ctx = canvasRef.current!.getContext("2d")!;
    const p = pos(e);
    ctx.beginPath(); ctx.moveTo(p.x, p.y);
    setStrokes((s) => s + 1);
  };
  const move = (e: React.PointerEvent) => {
    if (!drawing.current) return;
    const ctx = canvasRef.current!.getContext("2d")!;
    const p = pos(e);
    ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue("--red").trim() || "#E63A2E";
    ctx.lineWidth = 13; ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.lineTo(p.x, p.y); ctx.stroke();
  };
  const clear = () => {
    const c = canvasRef.current!;
    c.getContext("2d")!.clearRect(0, 0, c.width, c.height);
    setStrokes(0);
  };
  useEffect(() => { clear(); }, [idx]);

  return (
    <div className="mx-auto max-w-md">
      <div className="flex flex-wrap justify-center gap-2">
        {WORDS.map((w, i) => (
          <button key={w.hanzi} type="button" onClick={() => setIdx(i)}
            className={`hanzi rounded-xl px-3 py-1.5 text-lg font-bold ${i === idx ? "bg-[var(--red)] text-white" : "bg-[var(--surface)] border-2 border-[var(--line)]"}`}>
            {w.hanzi[0]}
          </button>
        ))}
      </div>
      <div className="relative mx-auto mt-5 aspect-square w-full max-w-[340px] overflow-hidden rounded-[28px] border-2 border-[var(--line)] bg-[var(--surface)] shadow-[0_18px_40px_var(--shadow)]">
        <svg className="absolute inset-0 h-full w-full" aria-hidden="true">
          <line x1="50%" y1="0" x2="50%" y2="100%" stroke="var(--line)" strokeDasharray="6 6" />
          <line x1="0" y1="50%" x2="100%" y2="50%" stroke="var(--line)" strokeDasharray="6 6" />
          <line x1="0" y1="0" x2="100%" y2="100%" stroke="var(--line)" strokeDasharray="6 6" opacity=".6" />
          <line x1="100%" y1="0" x2="0" y2="100%" stroke="var(--line)" strokeDasharray="6 6" opacity=".6" />
        </svg>
        {showGuide && (
          <span className="hanzi pointer-events-none absolute inset-0 flex items-center justify-center text-[11rem] font-bold leading-none text-[var(--ink)] opacity-[0.13]">{char}</span>
        )}
        <canvas ref={canvasRef} width={680} height={680} className="trace absolute inset-0 h-full w-full"
          onPointerDown={start} onPointerMove={move} onPointerUp={() => (drawing.current = false)} onPointerCancel={() => (drawing.current = false)}
          aria-label={`Area menulis hanzi ${char}`} />
      </div>
      <p className="mt-4 text-center">
        <span className="hanzi text-xl font-bold">{word.hanzi}</span>{" "}
        <span className="font-bold text-[var(--gold-ink)]">{word.pinyin}</span> — {word.arti}
        <span className="block text-sm text-[var(--muted)]">{strokes === 0 ? "Gambar mengikuti bayangan hanzi di atas." : `${strokes} goresan — lanjutkan!`}</span>
      </p>
      <div className="mx-auto mt-3 flex w-full max-w-md flex-col gap-2 min-[560px]:w-auto min-[560px]:max-w-none min-[560px]:flex-row min-[560px]:flex-wrap min-[560px]:justify-center">
        <button type="button" onClick={clear} className="inline-flex items-center justify-center gap-1.5 rounded-full border-2 border-[var(--line)] bg-[var(--surface)] px-4 py-2.5 text-sm font-bold">
          <Eraser size={15} /> Hapus
        </button>
        <button type="button" onClick={() => setShowGuide((g) => !g)} className="rounded-full border-2 border-[var(--line)] bg-[var(--surface)] px-4 py-2.5 text-sm font-bold">
          {showGuide ? "Sembunyikan panduan" : "Tampilkan panduan"}
        </button>
        <button type="button" onClick={() => speak(word.hanzi)} className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[var(--gold)] px-4 py-2.5 text-sm font-extrabold text-[#3A2700]">
          <Volume2 size={15} /> Bunyinya
        </button>
      </div>
    </div>
  );
}

/* ---------- newsletter, footer, chat ---------- */
function Newsletter() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [message, setMessage] = useState("");
  const submit = async () => {
    if (status === "sending" || status === "done") return;
    setStatus("sending");
    setMessage("");
    try {
      await client.subscribe({ email: email.trim() });
      setStatus("done");
    } catch (err) {
      setStatus("error");
      setMessage(err instanceof SdkRequestError ? err.message : "Ups, ada yang salah. Coba lagi ya.");
    }
  };
  return (
    <div className="text-center">
      <span className="hanzi inline-block -rotate-2 rounded-2xl bg-[var(--gold)] px-4 py-1.5 font-bold text-[#3A2700]">信箱</span>
      <h2 className="font-display mt-5 text-[clamp(1.9rem,6vw,2.8rem)] font-extrabold leading-tight">
        Dapat tips belajar Mandarin di <span className="text-[var(--red)]">inbox</span>-mu
      </h2>
      <p className="mx-auto mt-3 max-w-md text-[var(--muted)]">
        Berlangganan untuk update, tips belajar, dan konten Mandaozi terbaru. Tanpa spam.
      </p>
      {status === "done" ? (
        <div className="animate-pop mx-auto mt-7 max-w-md rounded-[24px] border-2 border-[var(--teal)] bg-[var(--surface)] p-5">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[var(--teal)] text-white"><Check size={24} /></span>
          <p className="mt-3 font-extrabold">Berhasil terdaftar! 🎉</p>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Tips Mandarin akan meluncur ke <strong className="text-[var(--ink)] [overflow-wrap:anywhere]">{email.trim()}</strong>.
          </p>
          <button type="button" onClick={() => { setEmail(""); setStatus("idle"); }}
            className="mt-4 text-sm font-extrabold text-[var(--red)] underline">Gunakan email lain</button>
        </div>
      ) : (
        <div className="mx-auto mt-7 flex max-w-md flex-col gap-2.5 sm:flex-row">
          <label className="flex flex-1 items-center gap-2 rounded-full border-2 border-[var(--line)] bg-[var(--surface)] px-4 py-3 focus-within:border-[var(--gold)]">
            <Mail size={17} className="shrink-0 text-[var(--muted)]" />
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") void submit(); }}
              placeholder="Masukkan alamat email" aria-label="Alamat email"
              className="w-full min-w-0 bg-transparent text-sm font-semibold outline-none placeholder:text-[var(--muted)]" />
          </label>
          <button type="button" onClick={() => void submit()} disabled={status === "sending"}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[var(--red)] px-6 py-3 font-extrabold text-white shadow-[0_12px_28px_var(--shadow)] transition hover:-translate-y-0.5 disabled:opacity-60">
            <Send size={16} /> {status === "sending" ? "Mengirim…" : "Berlangganan"}
          </button>
        </div>
      )}
      {status === "error" && <p className="mt-3 text-sm font-bold text-[var(--red)]">{message}</p>}
      <p className="mt-4 text-xs font-semibold text-[var(--muted)]">Kami menghormati privasimu. Berhenti kapan saja.</p>
    </div>
  );
}

const LEGAL = {
  privasi: {
    title: "Kebijakan Privasi",
    body: [
      "Kami hanya menyimpan alamat email yang kamu isi sendiri untuk mengirim tips belajar Mandarin.",
      "Email tidak dibagikan ke pihak ketiga. Kamu bisa berhenti berlangganan kapan saja dengan membalas email terakhir yang diterima.",
    ],
  },
  syarat: {
    title: "Syarat & Ketentuan",
    body: [
      "Mandaozi adalah platform belajar yang kontennya boleh berubah dan ditambah dari waktu ke waktu.",
      "Dengan memakai Playground dan fitur web ini, kamu setuju menggunakannya untuk belajar secara pribadi.",
    ],
  },
  cookie: {
    title: "Kebijakan Cookie",
    body: [
      "Halaman ini tidak memasang cookie pelacak iklan.",
      "Pilihan tema terang/gelap hanya berlaku selama halaman ini terbuka di perangkatmu.",
    ],
  },
} as const;

/* Ornamen fret (pola belah ketupat emas-merah) untuk tepi footer */
function FretBorder() {
  return (
    <svg className="block h-4 w-full" aria-hidden="true">
      <defs>
        <pattern id="mandaozi-fret" width="36" height="16" patternUnits="userSpaceOnUse">
          <path d="M18 2 L26 8 L18 14 L10 8 Z" fill="none" stroke="var(--gold)" strokeWidth="1.6" />
          <circle cx="18" cy="8" r="1.8" fill="var(--red)" />
          <circle cx="0" cy="8" r="1.6" fill="var(--gold)" />
          <circle cx="36" cy="8" r="1.6" fill="var(--gold)" />
        </pattern>
      </defs>
      <rect width="100%" height="16" fill="url(#mandaozi-fret)" />
    </svg>
  );
}

/* Kelopak bunga mei yang beterbangan di atas panorama footer */
const PETALS = [
  { left: "16%", top: "10%", delay: "0s", size: 13 },
  { left: "30%", top: "22%", delay: "1.6s", size: 10 },
  { left: "58%", top: "8%", delay: "0.8s", size: 12 },
  { left: "70%", top: "26%", delay: "2.4s", size: 9 },
  { left: "44%", top: "34%", delay: "3.1s", size: 10 },
];

/* Panorama footer murni elemen grafis SVG: semua warna dari token --scene-*
   di index.css, jadi ikut berganti saat tema light/dark berubah.
   Siang: matahari + burung. Malam: bulan sabit, bintang, jendela menyala. */
function FooterScene() {
  const blossoms = [
    { x: 58, y: 34, s: 1.15 }, { x: 128, y: 52, s: 0.9 }, { x: 204, y: 92, s: 1.05 },
    { x: 266, y: 128, s: 0.8 }, { x: 238, y: 58, s: 0.75 }, { x: 302, y: 76, s: 0.65 },
    { x: 92, y: 88, s: 0.7 }, { x: 168, y: 30, s: 0.65 },
  ];
  const stars = [
    [180, 70], [420, 48], [560, 96], [700, 42], [830, 82], [960, 52],
    [1080, 96], [1240, 44], [1360, 88], [640, 140], [900, 150], [340, 150],
  ] as const;
  const cloud = (x: number, y: number, s: number, opacity = 1) => (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={opacity}>
      <ellipse cx="-58" cy="10" rx="56" ry="24" fill="var(--scene-cloud)" />
      <ellipse cx="0" cy="-8" rx="64" ry="33" fill="var(--scene-cloud)" />
      <ellipse cx="60" cy="10" rx="54" ry="23" fill="var(--scene-cloud)" />
      <rect x="-96" y="4" width="192" height="26" rx="13" fill="var(--scene-cloud)" />
      <path d="M-16 12 a17 17 0 1 1 17 17 a11 11 0 1 0 -11 -11" fill="none"
        stroke="var(--scene-cloud-shadow)" strokeWidth="5" strokeLinecap="round" />
    </g>
  );
  const lanternDot = (x: number, y: number) => (
    <g key={`${x}-${y}`}>
      <line x1={x} y1={y - 16} x2={x} y2={y - 7} stroke="var(--gold)" strokeWidth="2.5" />
      <ellipse cx={x} cy={y} rx="13" ry="11" fill="var(--gold)" className="glow-dark" />
      <ellipse cx={x} cy={y} rx="9" ry="8" fill="var(--red)" />
      <text x={x} y={y + 4} textAnchor="middle" fontSize="9" fontWeight="700" fill="#FFE9A8" className="hanzi">福</text>
    </g>
  );
  return (
    <svg viewBox="0 0 1440 540" preserveAspectRatio="xMidYMax meet" aria-hidden="true"
      className="theme-scene absolute bottom-0 left-1/2 h-full w-auto max-w-none min-w-full -translate-x-[60%] sm:-translate-x-1/2"
      style={{ background: "linear-gradient(var(--scene-sky-1), var(--scene-sky-2) 55%, var(--scene-sky-3))" }}>
      <defs>
        <linearGradient id="scene-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" style={{ stopColor: "var(--scene-sky-1)" }} />
          <stop offset="55%" style={{ stopColor: "var(--scene-sky-2)" }} />
          <stop offset="100%" style={{ stopColor: "var(--scene-sky-3)" }} />
        </linearGradient>
      </defs>
      <rect width="1440" height="540" fill="url(#scene-sky)" />

      {/* bintang: hanya malam */}
      <g className="only-dark" fill="#FFE9A8">
        {stars.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={i % 3 === 0 ? 3 : 2} opacity={0.55 + (i % 4) * 0.12} />
        ))}
      </g>
      {/* matahari (siang) / bulan sabit (malam) */}
      <circle cx="330" cy="96" r="64" fill="var(--scene-orb)" opacity=".22" />
      <circle cx="330" cy="96" r="38" fill="var(--scene-orb)" />
      <circle cx="350" cy="84" r="33" fill="var(--scene-sky-1)" className="only-dark" />
      {/* burung: hanya siang */}
      <g className="only-light" fill="none" stroke="var(--muted)" strokeWidth="3.5" strokeLinecap="round" opacity=".55">
        <path d="M512 92 q12 -11 24 0 q12 -11 24 0" />
        <path d="M586 122 q9 -8 18 0 q9 -8 18 0" />
        <path d="M452 130 q8 -7 16 0 q8 -7 16 0" />
      </g>
      {cloud(660, 74, 0.55, 0.75)}
      {cloud(1010, 88, 0.45, 0.65)}

      {/* pegunungan berlapis */}
      <path d="M0 340 L180 240 L340 320 L520 215 L700 325 L880 235 L1060 330 L1240 250 L1440 335 V540 H0 Z" fill="var(--scene-mtn-far)" />
      <path d="M0 402 Q200 315 420 386 T840 380 T1440 392 V540 H0 Z" fill="var(--scene-mtn-mid)" />

      {/* paviliun kecil di kiri */}
      <g opacity=".9">
        <path d="M128 356 Q205 322 282 356 L264 362 L146 362 Z" fill="var(--scene-roof)" />
        <rect x="158" y="362" width="10" height="46" fill="var(--scene-building)" />
        <rect x="242" y="362" width="10" height="46" fill="var(--scene-building)" />
        <rect x="192" y="372" width="26" height="36" rx="12" fill="var(--scene-window)" />
        <rect x="140" y="406" width="130" height="9" rx="4" fill="var(--scene-building)" />
      </g>

      {/* bukit + pagoda di kanan */}
      <path d="M850 540 Q1000 362 1210 386 Q1370 404 1440 462 V540 Z" fill="var(--scene-mtn-near)" />
      <ellipse cx="1130" cy="300" rx="130" ry="150" fill="var(--gold)" className="glow-dark" />
      <g>
        <line x1="1130" y1="148" x2="1130" y2="186" stroke="var(--scene-roof)" strokeWidth="6" strokeLinecap="round" />
        <circle cx="1130" cy="144" r="8" fill="var(--gold)" />
        <path d="M1056 216 Q1130 178 1204 216 L1186 223 L1074 223 Z" fill="var(--scene-roof)" />
        <rect x="1092" y="223" width="76" height="40" fill="var(--scene-building)" />
        <rect x="1116" y="233" width="28" height="30" rx="13" fill="var(--scene-window)" />
        <path d="M1038 296 Q1130 254 1222 296 L1202 304 L1058 304 Z" fill="var(--scene-roof)" />
        <rect x="1082" y="304" width="96" height="44" fill="var(--scene-building)" />
        <rect x="1098" y="315" width="22" height="28" rx="10" fill="var(--scene-window)" />
        <rect x="1140" y="315" width="22" height="28" rx="10" fill="var(--scene-window)" />
        <path d="M1016 378 Q1130 330 1244 378 L1220 387 L1040 387 Z" fill="var(--scene-roof)" />
        <rect x="1070" y="387" width="120" height="52" fill="var(--scene-building)" />
        <rect x="1112" y="398" width="36" height="41" rx="17" fill="var(--scene-window)" />
        <rect x="1058" y="437" width="144" height="10" rx="5" fill="var(--scene-roof)" />
        {lanternDot(1046, 398)}
        {lanternDot(1214, 398)}
      </g>

      {/* gerbang paifang di tepi kanan */}
      <g>
        <rect x="1306" y="306" width="15" height="142" fill="var(--scene-building)" />
        <rect x="1392" y="306" width="15" height="142" fill="var(--scene-building)" />
        <path d="M1264 300 Q1356 272 1448 300 L1448 316 Q1356 292 1264 316 Z" fill="var(--scene-roof)" />
        <rect x="1284" y="336" width="144" height="13" rx="5" fill="var(--scene-roof)" />
        {lanternDot(1356, 372)}
      </g>

      {/* ranting bunga mei kiri atas */}
      <g fill="none" stroke="var(--scene-branch)" strokeLinecap="round">
        <path d="M-12 26 Q140 52 262 132" strokeWidth="11" />
        <path d="M108 46 Q192 36 272 68" strokeWidth="7" />
        <path d="M168 80 Q232 104 288 102" strokeWidth="6" />
      </g>
      {blossoms.map((b, i) => (
        <g key={i} transform={`translate(${b.x} ${b.y}) scale(${b.s})`}>
          {[0, 72, 144, 216, 288].map((a) => (
            <circle key={a} cx="0" cy="-10" r="9" transform={`rotate(${a})`}
              fill={i % 2 ? "var(--scene-blossom-deep)" : "var(--scene-blossom)"} />
          ))}
          <circle r="4" fill="var(--gold)" />
        </g>
      ))}

      {/* bukit depan + awan xiangyun */}
      <path d="M0 488 Q240 432 520 480 T1040 474 T1440 490 V540 H0 Z" fill="var(--scene-mtn-front)" />
      {cloud(128, 492, 1.15)}
      {cloud(452, 516, 0.85, 0.92)}
      {cloud(790, 506, 0.7, 0.85)}
      {cloud(1330, 500, 1.0)}
    </svg>
  );
}

function Footer({ onKursus }: { onKursus: () => void }) {
  const [legal, setLegal] = useState<keyof typeof LEGAL | null>(null);
  const socials = [
    { label: "Instagram Mandaozi", href: "https://www.instagram.com", icon: Instagram },
    { label: "Threads Mandaozi", href: "https://www.threads.net", icon: AtSign },
    { label: "TikTok Mandaozi", href: "https://www.tiktok.com", icon: Music2 },
    { label: "Facebook Mandaozi", href: "https://www.facebook.com", icon: Facebook },
  ];
  const cols: { title: string; links: { label: string; href?: string; legal?: keyof typeof LEGAL; action?: () => void }[] }[] = [
    { title: "Produk", links: [
      { label: "Playground", href: "#playground" },
      { label: "Lihat Kursus", action: onKursus },
      { label: "Mandarin Class", href: "#kelas" },
    ]},
    { title: "Akun", links: [
      { label: "Masuk", href: "#playground" },
      { label: "Daftar gratis", href: "#newsletter" },
      { label: "Kontak", href: "#faq" },
    ]},
    { title: "Legal", links: [
      { label: "Kebijakan Privasi", legal: "privasi" },
      { label: "Syarat & Ketentuan", legal: "syarat" },
      { label: "Kebijakan Cookie", legal: "cookie" },
    ]},
  ];
  return (
    <>
      <footer className="relative overflow-hidden border-t-2 border-[var(--line)] bg-[var(--surface)]">
        <FretBorder />
        {/* ornamen latar: awan xiangyun, watermark hanzi, lampion di layar lebar */}
        <Cloud className="animate-floaty pointer-events-none absolute right-[6%] top-10 w-32 opacity-50" />
        <Cloud className="pointer-events-none absolute left-[3%] top-56 w-24 opacity-35" style={{ animationDelay: "1.2s" }} />
        <span className="hanzi pointer-events-none absolute -right-3 top-28 select-none text-[10rem] font-bold leading-none text-[var(--red)] opacity-[0.05]" aria-hidden="true">云</span>
        <span className="hanzi pointer-events-none absolute left-[42%] top-64 hidden select-none text-[7rem] font-bold leading-none text-[var(--gold)] opacity-[0.06] lg:block" aria-hidden="true">福</span>
        <div className="pointer-events-none absolute left-8 top-4 hidden min-[1400px]:block"><Lantern small /></div>
        <div className="pointer-events-none absolute right-8 top-4 hidden min-[1400px]:block"><Lantern small delay="1.2s" /></div>
        <div className="relative z-10 mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:grid-cols-2 sm:px-6 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <div className="sm:col-span-2 lg:col-span-1">
            <a href="#atas" className="flex min-h-11 items-center gap-2.5">
              <LogoMark className="text-[32px]" />
              <span className="font-display text-2xl font-extrabold tracking-tight">Mandaozi</span>
            </a>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-[var(--muted)]">
              Mandaozi adalah platform belajar Mandarin dengan aplikasi edukasi mandiri dan kelas online live via Zoom.
            </p>
            <p className="mt-3 font-bold">Belajar Mandarin, satu langkah setiap saat.</p>
            <p className="mt-6 text-xs font-extrabold uppercase tracking-widest text-[var(--muted)]">Ikuti kami</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {socials.map((s) => (
                <a key={s.label} href={s.href} target="_blank" rel="noopener" aria-label={s.label}
                  className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-[var(--line)] bg-[var(--surface2)] text-[var(--muted)] transition hover:-translate-y-0.5 hover:border-[var(--red)] hover:text-[var(--red)]">
                  <s.icon size={17} />
                </a>
              ))}
            </div>
          </div>
          {cols.map((col) => (
            <div key={col.title}>
              <p className="text-xs font-extrabold uppercase tracking-widest text-[var(--muted)]">{col.title}</p>
              <ul className="mt-3 grid gap-2">
                {col.links.map((l) => (
                  <li key={l.label}>
                    {l.legal ? (
                      <button type="button" onClick={() => setLegal(l.legal!)}
                        className="text-sm font-semibold text-[var(--muted)] transition hover:text-[var(--red)]">{l.label}</button>
                    ) : l.action ? (
                      <button type="button" onClick={l.action}
                        className="text-sm font-semibold text-[var(--muted)] transition hover:text-[var(--red)]">{l.label}</button>
                    ) : (
                      <a href={l.href} className="text-sm font-semibold text-[var(--muted)] transition hover:text-[var(--red)]">{l.label}</a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        {/* band penutup: panorama pagoda, gerbang paifang, pegunungan & awan xiangyun */}
        <div className="relative overflow-hidden border-t border-[var(--line)]">
          <FooterScene />
          <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[var(--surface)] to-transparent" aria-hidden="true" />
          {PETALS.map((p, i) => (
            <span key={i} aria-hidden="true" className="animate-petal pointer-events-none absolute rounded-[70%_0_70%_0] bg-[var(--scene-blossom-deep)]"
              style={{ left: p.left, top: p.top, width: p.size, height: p.size * 0.72, animationDelay: p.delay }} />
          ))}
          <div className="relative flex min-h-[360px] flex-col items-center justify-start px-4 pb-28 pt-12 text-center sm:min-h-[440px] sm:pt-16 lg:min-h-[500px]">
            <div className="relative px-2 py-2">
              <span className="pointer-events-none absolute -inset-x-12 -inset-y-7 rounded-full blur-2xl" aria-hidden="true"
                style={{ background: "color-mix(in srgb, var(--surface) 72%, transparent)" }} />
              <div className="relative flex flex-col items-center">
                <span className="flex items-center gap-3 sm:gap-4">
                  <LogoMark className="text-[46px] sm:text-[60px]" />
                  <span className="h-12 w-px sm:h-14" aria-hidden="true"
                    style={{ background: "color-mix(in srgb, var(--ink) 30%, transparent)" }} />
                  <span className="font-display text-4xl font-extrabold tracking-tight text-[var(--ink)] sm:text-5xl">Mandaozi</span>
                </span>
                <span className="mt-2.5 text-sm font-bold tracking-[0.18em] text-[var(--muted)] sm:text-base">
                  Learn <span className="text-[var(--red)]">·</span> Play <span className="text-[var(--red)]">·</span> Connect
                </span>
                <span className="mt-6 flex items-center gap-3" aria-hidden="true">
                  <span className="h-px w-16 bg-gradient-to-r from-transparent to-[var(--gold-ink)] sm:w-24" />
                  <span className="block h-2.5 w-2.5 rotate-45 bg-[var(--red)] shadow-[0_0_0_3px_rgba(233,168,32,.35)]" />
                  <span className="h-px w-16 bg-gradient-to-l from-transparent to-[var(--gold-ink)] sm:w-24" />
                </span>
                <span className="mt-5 text-sm font-semibold text-[var(--muted)]">© 2026 Mandaozi. Semua hak dilindungi.</span>
                <span className="mt-1 text-sm font-semibold text-[var(--muted)]">
                  Dibuat supaya Mandarin jadi bagian harimu · <span className="hanzi font-bold text-[var(--ink)]">慢慢来</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </footer>

      {legal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 pt-[max(1rem,var(--safe-area-inset-top))]">
          <div className="flex min-h-full items-center justify-center p-4">
            <div className="animate-pop w-full max-w-md rounded-[28px] border-2 border-[var(--line)] bg-[var(--surface)] p-6 shadow-[0_24px_50px_var(--shadow)]">
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-display text-xl font-extrabold">{LEGAL[legal].title}</h3>
                <button type="button" onClick={() => setLegal(null)} aria-label="Tutup"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-[var(--line)] bg-[var(--surface2)]">
                  <X size={17} />
                </button>
              </div>
              {LEGAL[legal].body.map((p, i) => (
                <p key={i} className="mt-3 text-sm leading-relaxed text-[var(--muted)]">{p}</p>
              ))}
              <button type="button" onClick={() => setLegal(null)}
                className="mt-5 w-full rounded-full bg-[var(--red)] py-3 font-extrabold text-white">Mengerti</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function ChatBubble() {
  const [open, setOpen] = useState(false);
  return (
    <div className="fixed bottom-4 right-4 z-40 sm:bottom-6 sm:right-6">
      {open && (
        <div className="animate-pop mb-3 w-[min(20rem,calc(100vw-2rem))] rounded-[24px] border-2 border-[var(--line)] bg-[var(--surface)] p-5 shadow-[0_24px_50px_var(--shadow)]">
          <p className="text-xs font-extrabold uppercase tracking-widest text-[var(--teal)]">Mandaozi</p>
          <p className="mt-2 font-bold leading-snug">Halo! 👋 Ada yang bisa kami bantu soal belajar Mandarin?</p>
          <div className="mt-4 grid gap-2">
            <a href="#playground" onClick={() => setOpen(false)}
              className="rounded-2xl bg-[var(--red)] px-4 py-2.5 text-center text-sm font-extrabold text-white">Coba Playground</a>
            <a href="#faq" onClick={() => setOpen(false)}
              className="rounded-2xl border-2 border-[var(--line)] px-4 py-2.5 text-center text-sm font-extrabold">Tanya jawab dulu</a>
          </div>
        </div>
      )}
      <button type="button" onClick={() => setOpen((o) => !o)} aria-label={open ? "Tutup bantuan" : "Buka bantuan"}
        className="ml-auto flex h-14 w-14 items-center justify-center rounded-full bg-[var(--teal)] text-white shadow-[0_16px_36px_var(--shadow)] transition hover:scale-105">
        {open ? <X size={24} /> : <MessageCircle size={26} />}
      </button>
    </div>
  );
}

/* ---------- navbar + dropdown (mobile-first) ---------- */
function LogoMark({ className = "text-[30px]" }: { className?: string }) {
  return (
    <span aria-hidden="true" className={`hanzi relative inline-block shrink-0 font-black leading-none text-[var(--ink)] ${className}`}>
      你
      <span className="absolute -right-[0.16em] top-[0.06em] h-[0.11em] w-[0.44em] -rotate-[24deg] rounded-full bg-[var(--red)]" />
      <span className="absolute right-[0.03em] top-[0.30em] h-[0.09em] w-[0.09em] rounded-full bg-[var(--gold)]" />
    </span>
  );
}

const NAV_TEXT = {
  id: {
    signIn: "Masuk", signUp: "Daftar", products: "Produk", mandarinClass: "Kelas Mandarin",
    dashboard: "Masuk ke Dashboard", playground: "Playground", pricing: "Lihat Kursus",
    language: "Bahasa", theme: "Tema", light: "Terang", dark: "Gelap",
    why: "Kenapa Mandaozi", community: "Komunitas", faq: "FAQ", start: "Mulai Belajar",
    openMenu: "Buka menu", closeMenu: "Tutup menu", nav: "Navigasi utama", menu: "Menu utama",
  },
  en: {
    signIn: "Sign in", signUp: "Sign up", products: "Products", mandarinClass: "Mandarin Class",
    dashboard: "Sign in to Dashboard", playground: "Playground", pricing: "View Courses",
    language: "Language", theme: "Theme", light: "Light", dark: "Dark",
    why: "Why Mandaozi", community: "Community", faq: "FAQ", start: "Start Learning",
    openMenu: "Open menu", closeMenu: "Close menu", nav: "Main navigation", menu: "Main menu",
  },
} as const;
type Lang = keyof typeof NAV_TEXT;

function MenuLink({ href, icon: Icon, label, onClick }: {
  href: string; icon: typeof BookOpen; label: string; onClick: () => void;
}) {
  return (
    <a href={href} onClick={onClick}
      className="group flex min-h-[52px] items-center gap-3 rounded-2xl px-3 py-2 text-[15px] font-bold transition hover:bg-[var(--surface2)] active:bg-[var(--surface2)]">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--surface2)] text-[var(--gold-ink)] transition group-hover:bg-[var(--gold)] group-hover:text-[#3A2700]">
        <Icon size={19} />
      </span>
      <span className="min-w-0 [overflow-wrap:anywhere]">{label}</span>
    </a>
  );
}

function Navbar({ dark, setDark, lang, setLang, onDashboard, onKursus }: {
  dark: boolean;
  setDark: React.Dispatch<React.SetStateAction<boolean>>;
  lang: Lang;
  setLang: React.Dispatch<React.SetStateAction<Lang>>;
  onDashboard: () => void;
  onKursus: () => void;
}) {
  const [open, setOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const t = NAV_TEXT[lang];
  const close = () => setOpen(false);

  /* Dropdown yang benar: tutup saat klik di luar / tekan Esc, fokus kembali ke tombol */
  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setOpen(false); buttonRef.current?.focus(); }
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const inlineLinks = [
    { label: t.why, href: "#kenapa" },
    { label: t.playground, href: "#playground" },
    { label: t.community, href: "#komunitas" },
    { label: t.faq, href: "#faq" },
  ];

  return (
    <header ref={headerRef} data-safe-area-sticky-top className="sticky z-40 border-b border-[var(--line)] backdrop-blur-md"
      style={{ top: "var(--safe-area-inset-top)", background: "var(--header)" }}>
      <div className="relative mx-auto flex max-w-6xl items-center gap-2 px-4 py-3 sm:gap-3 sm:px-6">
        <a href="#atas" onClick={close} className="flex min-h-11 shrink-0 items-center gap-2" aria-label="Mandaozi">
          <LogoMark className="text-[30px] sm:text-[34px]" />
          <span className="font-display text-[22px] font-extrabold tracking-tight sm:text-2xl">Mandaozi</span>
        </a>

        {/* Desktop: tautan utama sebaris; mobile: masuk ke dropdown */}
        <nav aria-label={t.nav} className="hidden flex-1 items-center justify-center gap-1 lg:flex">
          {inlineLinks.map((l) => (
            <a key={l.href} href={l.href}
              className="whitespace-nowrap rounded-full px-3.5 py-2.5 text-sm font-bold text-[var(--muted)] transition hover:bg-[var(--surface2)] hover:text-[var(--ink)]">
              {l.label}
            </a>
          ))}
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-2 lg:ml-0">
          <button type="button" onClick={() => setDark((d) => !d)} aria-pressed={dark}
            aria-label={dark ? t.light : t.dark}
            className="flex h-11 w-11 items-center justify-center rounded-2xl border-2 border-[var(--line)] bg-[var(--surface)] transition hover:border-[var(--gold)]">
            {dark ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          <a href="#dashboard" onClick={() => { close(); onDashboard(); }}
            className="inline-flex min-h-11 items-center rounded-full border-2 border-[var(--line)] bg-[var(--surface)] px-4 text-sm font-extrabold transition hover:border-[var(--gold)] sm:px-5">
            {t.signIn}
          </a>
          <a href="#playground" onClick={close}
            className="hidden min-h-11 items-center rounded-full bg-[var(--red)] px-5 text-sm font-extrabold text-white shadow-[0_10px_24px_var(--shadow)] transition hover:-translate-y-0.5 xl:inline-flex">
            {t.start}
          </a>
          <button ref={buttonRef} type="button" onClick={() => setOpen((o) => !o)}
            aria-expanded={open} aria-controls="menu-utama" aria-label={open ? t.closeMenu : t.openMenu}
            className={`flex h-11 w-11 items-center justify-center rounded-2xl border-2 transition ${
              open
                ? "border-[var(--red)] bg-[var(--red)] text-white"
                : "border-[var(--line)] bg-[var(--surface)] hover:border-[var(--gold)]"}`}>
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>

        {open && (
          <nav id="menu-utama" aria-label={t.menu}
            className="animate-menu absolute right-4 top-[calc(100%+8px)] max-h-[calc(100dvh-var(--safe-area-inset-top)-6rem)] w-[min(23rem,calc(100vw-2rem))] overflow-y-auto overscroll-contain rounded-[28px] border-2 border-[var(--line)] bg-[var(--surface)] p-4 shadow-[0_28px_60px_var(--shadow)] sm:right-6 sm:p-5">
            <div className="flex items-center justify-between gap-3 border-b border-[var(--line)] px-2 pb-4 pt-1">
              <span className="flex items-center gap-2.5">
                <LogoMark className="text-[28px]" />
                <span className="font-display text-base font-extrabold tracking-[0.22em]">Mandaozi</span>
              </span>
              <button type="button" onClick={() => { close(); buttonRef.current?.focus(); }} aria-label={t.closeMenu}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-[var(--line)] bg-[var(--surface2)] transition hover:border-[var(--gold)]">
                <X size={18} />
              </button>
            </div>

            <p className="px-3 pb-1 pt-4 text-[11px] font-extrabold uppercase tracking-[0.14em] text-[var(--muted)]">{t.products}</p>
            <div className="grid gap-0.5">
              <MenuLink href="#kelas" icon={GraduationCap} label={t.mandarinClass} onClick={close} />
              <MenuLink href="#dashboard" icon={LayoutDashboard} label={t.dashboard} onClick={() => { close(); onDashboard(); }} />
            </div>

            <hr className="mx-3 my-3 border-[var(--line)]" />
            <div className="grid gap-0.5">
              <MenuLink href="#playground" icon={Gamepad2} label={t.playground} onClick={close} />
              <MenuLink href="#kursus" icon={GraduationCap} label={t.pricing} onClick={() => { close(); onKursus(); }} />
            </div>

            <hr className="mx-3 my-3 border-[var(--line)]" />
            <div className="grid gap-3 px-3 py-1">
              <div className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-2.5 text-[15px] font-bold">
                  <Languages size={19} className="shrink-0 text-[var(--muted)]" /> {t.language}
                </span>
                <span role="group" aria-label={t.language}
                  className="flex shrink-0 rounded-full border-2 border-[var(--line)] bg-[var(--surface2)] p-1">
                  {(["id", "en"] as Lang[]).map((l) => (
                    <button key={l} type="button" onClick={() => setLang(l)} aria-pressed={lang === l}
                      className={`min-h-10 min-w-[52px] rounded-full px-3 text-sm font-extrabold uppercase transition ${
                        lang === l ? "bg-[var(--surface)] text-[var(--red)] shadow-sm" : "text-[var(--muted)] hover:text-[var(--ink)]"}`}>
                      {l}
                    </button>
                  ))}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-2.5 text-[15px] font-bold">
                  <Moon size={19} className="shrink-0 text-[var(--muted)]" /> {t.theme}
                </span>
                <span role="group" aria-label={t.theme}
                  className="flex shrink-0 rounded-full border-2 border-[var(--line)] bg-[var(--surface2)] p-1">
                  <button type="button" onClick={() => setDark(false)} aria-pressed={!dark} aria-label={t.light}
                    className={`flex min-h-10 min-w-[52px] items-center justify-center rounded-full px-3 transition ${
                      !dark ? "bg-[var(--surface)] text-[var(--gold-ink)] shadow-sm" : "text-[var(--muted)] hover:text-[var(--ink)]"}`}>
                    <Sun size={18} />
                  </button>
                  <button type="button" onClick={() => setDark(true)} aria-pressed={dark} aria-label={t.dark}
                    className={`flex min-h-10 min-w-[52px] items-center justify-center rounded-full px-3 transition ${
                      dark ? "bg-[var(--surface)] text-[var(--gold-ink)] shadow-sm" : "text-[var(--muted)] hover:text-[var(--ink)]"}`}>
                    <Moon size={18} />
                  </button>
                </span>
              </div>
            </div>

            <hr className="mx-3 my-3 border-[var(--line)]" />
            <div className="grid grid-cols-2 gap-2.5 px-1 pb-1">
              <a href="#playground" onClick={close}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border-2 border-[var(--line)] px-3 text-sm font-extrabold transition hover:border-[var(--gold)]">
                <LogIn size={17} className="shrink-0" /> {t.signIn}
              </a>
              <a href="#newsletter" onClick={close}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[var(--red)] px-3 text-sm font-extrabold text-white shadow-[0_10px_24px_var(--shadow)] transition hover:-translate-y-0.5">
                <UserPlus size={17} className="shrink-0" /> {t.signUp}
              </a>
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}

/* ---------- dashboard: halaman tersendiri (simpel) ---------- */
const MISSIONS = [
  { id: "lesson", label: "Selesaikan 1 pelajaran", hanzi: "学", xp: 20 },
  { id: "listen", label: "Latihan dengar 5 kata", hanzi: "听", xp: 15 },
  { id: "write", label: "Tulis 3 hanzi", hanzi: "写", xp: 15 },
  { id: "review", label: "Review kartu yang belum hafal", hanzi: "复习", xp: 10 },
];

/* ---------- kalender history: kotak per hari terisi air sesuai XP ---------- */
const MONTH_NAMES = ["Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
const WEEKDAYS = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];
const dateKey = (y: number, m: number, d: number) =>
  `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
const monthKey = (y: number, m: number) => `${y}-${String(m + 1).padStart(2, "0")}`;

function LearningCalendar({ year, month, history, selectedDate, onSelectDate, onMonthChange,
  todayKey, targetXp, loading, error, onRetry }: {
  year: number;
  month: number;
  history: Record<string, LearningDay>;
  selectedDate: string;
  onSelectDate: (date: string) => void;
  onMonthChange: (year: number, month: number) => void;
  todayKey: string;
  targetXp: number;
  loading: boolean;
  error: string;
  onRetry: () => void;
}) {
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstOffset = (new Date(year, month, 1).getDay() + 6) % 7; // minggu mulai Senin
  const cells: (number | null)[] = [
    ...Array.from({ length: firstOffset }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  const records = Object.values(history);
  const totalXp = records.reduce((s, r) => s + r.xp, 0);
  const activeDays = records.filter((r) => r.xp > 0).length;
  const fullDays = records.filter((r) => r.xp >= r.targetXp).length;

  const sel = history[selectedDate];
  const [selY, selM, selD] = selectedDate.split("-").map(Number);
  const selXp = sel?.xp ?? 0;
  const selTarget = sel?.targetXp ?? targetXp;
  const selPct = Math.min(100, Math.round((selXp / selTarget) * 100));
  const selIsFuture = selectedDate > todayKey;

  const move = (delta: number) => {
    const d = new Date(year, month + delta, 1);
    onMonthChange(d.getFullYear(), d.getMonth());
  };

  return (
    <section aria-label="Kalender history pembelajaran"
      className="mt-10 rounded-[28px] border-2 border-[var(--line)] bg-[var(--surface)] p-5 shadow-[0_24px_50px_var(--shadow)] sm:p-6">
      <div className="flex items-start gap-3">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--teal)] text-white">
          <CalendarDays size={24} />
        </span>
        <div className="min-w-0">
          <h2 className="font-display text-2xl font-extrabold leading-tight">History pembelajaran</h2>
          <p className="text-sm text-[var(--muted)]">
            Satu kotak satu hari — airnya naik sesuai XP dari target harian {targetXp} XP.
          </p>
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between gap-2">
        <button type="button" onClick={() => move(-1)} aria-label="Bulan sebelumnya"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-[var(--line)] bg-[var(--surface2)] transition hover:border-[var(--gold)]">
          <ChevronLeft size={20} />
        </button>
        <p className="font-display text-center text-lg font-extrabold sm:text-xl">
          {MONTH_NAMES[month]} {year}
          {loading && <span className="block text-xs font-bold text-[var(--muted)]">Memuat history…</span>}
        </p>
        <button type="button" onClick={() => move(1)} aria-label="Bulan berikutnya"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-[var(--line)] bg-[var(--surface2)] transition hover:border-[var(--gold)]">
          <ChevronRight size={20} />
        </button>
      </div>

      {error ? (
        <div className="mt-4 rounded-2xl border-2 border-dashed border-[var(--red)] p-4 text-center">
          <p className="text-sm font-bold text-[var(--red)]">{error}</p>
          <button type="button" onClick={onRetry}
            className="mt-2 rounded-full bg-[var(--red)] px-5 py-2 text-sm font-extrabold text-white">Coba lagi</button>
        </div>
      ) : (
        <>
          <div className="mt-4 grid grid-cols-7 gap-1.5 sm:gap-2" aria-hidden="true">
            {WEEKDAYS.map((d) => (
              <span key={d} className="pb-0.5 text-center text-[11px] font-extrabold uppercase tracking-wide text-[var(--muted)]">{d}</span>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
            {cells.map((day, i) => {
              if (day === null) return <span key={`kosong-${i}`} aria-hidden="true" />;
              const key = dateKey(year, month, day);
              const rec = history[key];
              const xp = rec?.xp ?? 0;
              const target = rec?.targetXp ?? targetXp;
              const pct = Math.min(100, (xp / target) * 100);
              const isToday = key === todayKey;
              const isFuture = key > todayKey;
              const isSelected = key === selectedDate;
              return (
                <button key={key} type="button" onClick={() => onSelectDate(key)} aria-pressed={isSelected}
                  aria-label={`${day} ${MONTH_NAMES[month]} ${year}: ${xp} dari ${target} XP${isToday ? ", hari ini" : ""}`}
                  className={`relative aspect-square overflow-hidden rounded-2xl border-2 bg-[var(--surface2)] transition hover:-translate-y-0.5 ${
                    isSelected ? "border-[var(--gold)] shadow-[0_0_0_2px_var(--gold)]"
                    : isToday ? "border-[var(--red)]"
                    : "border-[var(--line)]"}`}>
                  {pct > 0 && (
                    <span aria-hidden="true" className="absolute inset-x-0 bottom-0 transition-[height] duration-700 ease-out"
                      style={{ height: `${pct}%`, background: "linear-gradient(to top, var(--teal), color-mix(in srgb, var(--teal) 55%, white))" }}>
                      <svg viewBox="0 0 120 12" preserveAspectRatio="none" aria-hidden="true"
                        className="animate-wave absolute left-0 top-0 h-[10px] w-[200%]">
                        <path d="M0 8 Q15 2 30 8 T60 8 T90 8 T120 8 V12 H0 Z" fill="var(--teal)" opacity=".5" />
                      </svg>
                      <span className="absolute bottom-[18%] left-[22%] h-1.5 w-1.5 rounded-full bg-white/50" />
                      <span className="absolute bottom-[42%] right-[24%] h-1 w-1 rounded-full bg-white/40" />
                    </span>
                  )}
                  {isToday && (
                    <span aria-hidden="true" className="absolute left-1/2 top-1 z-10 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-[var(--red)]" />
                  )}
                  {pct >= 100 && (
                    <span aria-hidden="true" className="absolute right-1 top-1 z-10 flex h-4 w-4 items-center justify-center rounded-full bg-[var(--gold)] text-[#3A2700]">
                      <Check size={11} strokeWidth={3.5} />
                    </span>
                  )}
                  <span className={`absolute inset-0 z-10 flex items-center justify-center font-display text-base font-extrabold sm:text-lg ${
                    pct >= 55 ? "text-white" : ""} ${isFuture ? "opacity-40" : ""}`}>
                    {day}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-bold text-[var(--muted)]">
            <span className="flex items-center gap-1.5">
              <span className="h-3.5 w-3.5 rounded border-2 border-[var(--line)] bg-[var(--surface2)]" /> Belum ada XP
            </span>
            <span className="flex items-center gap-1.5">
              <span className="relative h-3.5 w-3.5 overflow-hidden rounded border-2 border-[var(--line)] bg-[var(--surface2)]">
                <span className="absolute inset-x-0 bottom-0 h-1/2 bg-[var(--teal)]" />
              </span> Terisi sebagian
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-3.5 w-3.5 rounded border-2 border-[var(--line)] bg-[var(--teal)]" /> Target tercapai
            </span>
          </div>

          <div key={selectedDate} className="animate-pop mt-4 rounded-2xl bg-[var(--surface2)] p-4">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="font-extrabold">
                  {selD} {MONTH_NAMES[selM - 1]} {selY}
                  {selectedDate === todayKey && <span className="text-[var(--red)]"> · Hari ini</span>}
                </p>
                <p className="text-sm font-semibold text-[var(--muted)]">
                  {selIsFuture
                    ? `Belum tiba — targetnya ${selTarget} XP`
                    : selXp === 0
                      ? `Tidak ada XP tercatat · 0 / ${selTarget} XP`
                      : `${selXp} / ${selTarget} XP${selPct >= 100 ? " · target tercapai 🎉" : ""}`}
                </p>
              </div>
              <span className="font-display shrink-0 text-3xl font-extrabold text-[var(--teal)]">{selPct}%</span>
            </div>
            <div className="mt-3 h-3 overflow-hidden rounded-full bg-[var(--bg2)]">
              <div className="h-full rounded-full bg-[var(--teal)] transition-all duration-700" style={{ width: `${selPct}%` }} />
            </div>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2 text-center">
            {[
              { value: `${totalXp} XP`, label: "Total bulan ini" },
              { value: `${activeDays} hari`, label: "Hari aktif" },
              { value: `${fullDays} hari`, label: "Target tercapai" },
            ].map((s) => (
              <div key={s.label} className="rounded-2xl border-2 border-[var(--line)] px-2 py-3">
                <p className="font-display text-lg font-extrabold leading-none">{s.value}</p>
                <p className="mt-1 text-[11px] font-bold text-[var(--muted)]">{s.label}</p>
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  );
}

/* ---------- page World tersendiri ---------- */
type WorldDef = {
  id: number; level: string; name: string; hanzi: string; desc: string;
  accent: string; icon: typeof Home; regions: number; locations: number; exp: number;
};
const WORLDS: WorldDef[] = [
  { id: 1, level: "Beginner", name: "The Beginning Village", hanzi: "新手村", accent: "var(--red)", icon: Home,
    desc: "Mulai perjalanan Mandarinmu di desa yang hangat, tempat setiap sapaan membuka jalan baru.",
    regions: 2, locations: 4, exp: 780 },
  { id: 2, level: "Elementary", name: "The Living Marketplace", hanzi: "热闹市场", accent: "var(--gold-ink)", icon: Store,
    desc: "Tawar-menawar, pesan makanan, dan kelilingi pasar yang ramai pakai Mandarin.",
    regions: 3, locations: 6, exp: 980 },
  { id: 3, level: "Intermediate", name: "The Knowledge Academy", hanzi: "知识学院", accent: "var(--teal)", icon: Landmark,
    desc: "Belajar, bertanya, dan menyampaikan ide di akademi kuno.",
    regions: 3, locations: 7, exp: 1240 },
  { id: 4, level: "Upper Intermediate", name: "The Great City", hanzi: "大城市", accent: "var(--red-dark)", icon: Building2,
    desc: "Naik transportasi, bekerja, dan jalani hidup kota dengan Mandarin yang percaya diri.",
    regions: 4, locations: 9, exp: 1680 },
  { id: 5, level: "Advanced", name: "Beyond the Horizon", hanzi: "天边之外", accent: "var(--gold-ink)", icon: Sunrise,
    desc: "Jelajahi cerita, budaya, dan ekspresi yang fasih melampaui dasar-dasarnya.",
    regions: 4, locations: 10, exp: 2200 },
];

const VILLAGE_LOCATIONS = [
  { id: "gerbang", name: "Gerbang Desa", hanzi: "村口", pinyin: "cūnkǒu", region: "Pintu Masuk",
    npc: "Penjaga Gerbang", npcHanzi: "老王", quest: "Sapa penjaga gerbang", exp: 120,
    phrase: "你好！欢迎来到村子。", phrasePinyin: "Nǐ hǎo! Huānyíng láidào cūnzi.", phraseArti: "Halo! Selamat datang di desa." },
  { id: "teh", name: "Rumah Teh", hanzi: "茶馆", pinyin: "cháguǎn", region: "Pintu Masuk",
    npc: "Pemilik Rumah Teh", npcHanzi: "阿姨", quest: "Pesan secangkir teh", exp: 180,
    phrase: "我想喝茶。", phrasePinyin: "Wǒ xiǎng hē chá.", phraseArti: "Saya ingin minum teh." },
  { id: "bambu", name: "Kebun Bambu", hanzi: "竹林", pinyin: "zhúlín", region: "Jantung Desa",
    npc: "Anak Desa", npcHanzi: "小明", quest: "Tanya nama benda di kebun", exp: 220,
    phrase: "这是什么？", phrasePinyin: "Zhè shì shénme?", phraseArti: "Ini apa?" },
  { id: "balai", name: "Balai Desa", hanzi: "礼堂", pinyin: "lǐtáng", region: "Jantung Desa",
    npc: "Kepala Desa", npcHanzi: "村长", quest: "Ucapkan terima kasih ke warga", exp: 260,
    phrase: "谢谢大家！", phrasePinyin: "Xièxie dàjiā!", phraseArti: "Terima kasih semuanya!" },
];

const MARKET_PREVIEW = [
  { name: "Pasar Pagi", hanzi: "早市", pinyin: "zǎoshì" },
  { name: "Kedai Mi", hanzi: "面馆", pinyin: "miànguǎn" },
  { name: "Toko Buah", hanzi: "水果店", pinyin: "shuǐguǒ diàn" },
];

function WorldPage({ entered, setEntered, completed, setCompleted }: {
  entered: number | null;
  setEntered: React.Dispatch<React.SetStateAction<number | null>>;
  completed: Set<string>;
  setCompleted: React.Dispatch<React.SetStateAction<Set<string>>>;
}) {
  const [selectedLoc, setSelectedLoc] = useState(VILLAGE_LOCATIONS[0].id);
  const [lockedNotice, setLockedNotice] = useState<number | null>(null);
  const earnedExp = VILLAGE_LOCATIONS.filter((l) => completed.has(l.id)).reduce((s, l) => s + l.exp, 0);
  const villagePct = Math.round((completed.size / VILLAGE_LOCATIONS.length) * 100);
  const villageDone = completed.size === VILLAGE_LOCATIONS.length;
  const isAvailable = (w: WorldDef) => w.id === 1 || (w.id === 2 && villageDone);
  const progressOf = (w: WorldDef) => (w.id === 1 ? villagePct : 0);
  const enter = (id: number) => { setEntered(id); window.scrollTo(0, 0); };

  /* ----- detail world yang dimasuki ----- */
  if (entered !== null) {
    const world = WORLDS.find((w) => w.id === entered)!;
    const loc = VILLAGE_LOCATIONS.find((l) => l.id === selectedLoc) ?? VILLAGE_LOCATIONS[0];
    const locDone = completed.has(loc.id);
    return (
      <main className="mx-auto max-w-3xl px-4 pb-28 pt-8 sm:px-6 lg:pb-16">
        <button type="button" onClick={() => { setEntered(null); window.scrollTo(0, 0); }}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-full border-2 border-[var(--line)] bg-[var(--surface)] px-4 text-sm font-extrabold transition hover:border-[var(--gold)]">
          <ArrowRight size={16} className="-scale-x-100" /> Semua World
        </button>

        <section className="relative mt-5 overflow-hidden rounded-[28px] border-2 border-[var(--line)] p-6 shadow-[0_24px_50px_var(--shadow)] sm:p-8"
          style={{ background: `linear-gradient(135deg, color-mix(in srgb, ${world.accent} 16%, var(--surface)), var(--surface) 65%)` }}>
          <span className="hanzi pointer-events-none absolute -right-2 -top-5 select-none text-8xl font-bold opacity-10" style={{ color: world.accent }} aria-hidden="true">{world.hanzi}</span>
          <span className="relative flex h-14 w-14 items-center justify-center rounded-2xl text-white" style={{ background: world.accent }}>
            <world.icon size={28} />
          </span>
          <p className="relative mt-4 text-xs font-extrabold uppercase tracking-[0.16em]" style={{ color: world.accent }}>
            World {world.id} · {world.level}
          </p>
          <h1 className="font-display relative mt-1.5 text-[clamp(1.9rem,6vw,2.8rem)] font-extrabold leading-tight">{world.name}</h1>
          <p className="relative mt-2 max-w-xl text-[var(--muted)]">{world.desc}</p>
          {world.id === 1 && (
            <div className="relative mt-5">
              <div className="flex justify-between text-sm font-bold">
                <span>Progres eksplorasi</span><span style={{ color: world.accent }}>{villagePct}%</span>
              </div>
              <div className="mt-1.5 h-3 overflow-hidden rounded-full bg-[var(--surface2)]">
                <div className="h-full rounded-full transition-all duration-500" style={{ width: `${villagePct}%`, background: world.accent }} />
              </div>
              <p className="mt-2 text-sm font-semibold text-[var(--muted)]">
                {completed.size} dari {VILLAGE_LOCATIONS.length} quest selesai · {earnedExp} EXP terkumpul
                {villageDone && " · World 2 terbuka! 🎉"}
              </p>
            </div>
          )}
        </section>

        {world.id === 1 ? (
          <>
            <h2 className="font-display mt-10 text-2xl font-extrabold">Pilih lokasi</h2>
            <p className="mt-1 text-sm text-[var(--muted)]">2 wilayah · 4 lokasi — temui NPC-nya dan selesaikan quest untuk dapat EXP.</p>
            <div className="mt-4 grid grid-cols-1 gap-3 min-[520px]:grid-cols-2">
              {VILLAGE_LOCATIONS.map((l) => {
                const done = completed.has(l.id);
                const active = selectedLoc === l.id;
                return (
                  <button key={l.id} type="button" onClick={() => setSelectedLoc(l.id)} aria-pressed={active}
                    className={`rounded-[24px] border-2 bg-[var(--surface)] p-4 text-left shadow-[0_12px_28px_var(--shadow)] transition hover:-translate-y-0.5 ${
                      active ? "border-[var(--gold)]" : "border-[var(--line)] hover:border-[var(--gold)]"}`}>
                    <span className="flex items-start gap-3">
                      <span className="hanzi flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--surface2)] text-base font-bold text-[var(--red)]">{l.hanzi}</span>
                      <span className="min-w-0 flex-1">
                        <span className="font-display block text-lg font-extrabold leading-tight">{l.name}</span>
                        <span className="text-sm font-semibold text-[var(--muted)]">{l.pinyin} · {l.region}</span>
                      </span>
                      {done && (
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--teal)] text-white"><Check size={15} strokeWidth={3} /></span>
                      )}
                    </span>
                    <span className="mt-3 flex items-center justify-between text-xs font-extrabold">
                      <span className="text-[var(--muted)]">{done ? "Quest selesai" : "Quest tersedia"}</span>
                      <span className="rounded-full bg-[var(--surface2)] px-2.5 py-1 text-[var(--red)]">+{l.exp} EXP</span>
                    </span>
                  </button>
                );
              })}
            </div>

            <section key={loc.id} className="animate-pop mt-6 rounded-[28px] border-2 border-[var(--line)] bg-[var(--surface)] p-5 shadow-[0_24px_50px_var(--shadow)] sm:p-6" aria-label={`Quest di ${loc.name}`}>
              <p className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.14em] text-[var(--gold-ink)]">
                <ScrollText size={15} /> Quest · {loc.name}
              </p>
              <h3 className="font-display mt-2 text-2xl font-extrabold leading-tight">{loc.quest}</h3>
              <p className="mt-2 flex flex-wrap items-center gap-2 text-sm font-semibold text-[var(--muted)]">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--surface2)] px-3 py-1">
                  <User size={14} /> NPC: {loc.npc} <span className="hanzi font-bold text-[var(--ink)]">{loc.npcHanzi}</span>
                </span>
                <span className="rounded-full bg-[var(--surface2)] px-3 py-1 font-extrabold text-[var(--red)]">Hadiah +{loc.exp} EXP</span>
              </p>
              <div className="mt-4 rounded-2xl bg-[var(--surface2)] p-4">
                <p className="text-xs font-extrabold uppercase tracking-wide text-[var(--muted)]">Kalimat yang dilatih</p>
                <p className="hanzi mt-1.5 text-2xl font-bold leading-snug">{loc.phrase}</p>
                <p className="mt-1 font-bold text-[var(--gold-ink)]">{loc.phrasePinyin}</p>
                <p className="text-sm text-[var(--muted)]">{loc.phraseArti}</p>
              </div>
              <div className="mt-5 flex flex-col gap-2.5 min-[520px]:flex-row">
                <button type="button" onClick={() => speak(loc.phrase)}
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[var(--gold)] px-6 font-extrabold text-[#3A2700] transition hover:-translate-y-0.5">
                  <Volume2 size={17} /> Dengarkan
                </button>
                {locDone ? (
                  <span className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[var(--teal)] px-6 font-extrabold text-white">
                    <Check size={17} strokeWidth={3} /> Quest selesai · +{loc.exp} EXP
                  </span>
                ) : (
                  <button type="button"
                    onClick={() => setCompleted((s) => new Set(s).add(loc.id))}
                    className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[var(--red)] px-6 font-extrabold text-white shadow-[0_12px_28px_var(--shadow)] transition hover:-translate-y-0.5">
                    Selesaikan quest <ArrowRight size={17} />
                  </button>
                )}
              </div>
              {villageDone && (
                <button type="button" onClick={() => enter(2)}
                  className="animate-pop mt-4 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border-2 border-[var(--gold)] bg-[var(--surface2)] px-6 font-extrabold text-[var(--gold-ink)] transition hover:-translate-y-0.5">
                  <Store size={17} /> The Living Marketplace sudah terbuka — masuk sekarang
                </button>
              )}
            </section>
          </>
        ) : (
          <>
            <h2 className="font-display mt-10 text-2xl font-extrabold">Lokasi di pasar ini</h2>
            <p className="mt-1 text-sm text-[var(--muted)]">Quest-nya sedang disiapkan — ini pratinjau tempat yang akan kamu datangi.</p>
            <ul className="mt-4 grid gap-3">
              {MARKET_PREVIEW.map((l) => (
                <li key={l.name} className="flex items-center gap-4 rounded-[24px] border-2 border-[var(--line)] bg-[var(--surface)] p-4 shadow-[0_12px_28px_var(--shadow)]">
                  <span className="hanzi flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--surface2)] text-base font-bold text-[var(--gold-ink)]">{l.hanzi}</span>
                  <span className="min-w-0">
                    <span className="font-display block text-lg font-extrabold leading-tight">{l.name}</span>
                    <span className="text-sm font-semibold text-[var(--muted)]">{l.pinyin} · quest segera hadir</span>
                  </span>
                  <MapPin size={18} className="ml-auto shrink-0 text-[var(--red)]" />
                </li>
              ))}
            </ul>
          </>
        )}
      </main>
    );
  }

  /* ----- daftar world ----- */
  return (
    <main className="mx-auto max-w-4xl px-4 pb-28 pt-8 sm:px-6 lg:pb-16">
      <section className="relative overflow-hidden rounded-[28px] border-2 border-[var(--line)] p-6 shadow-[0_24px_50px_var(--shadow)] sm:p-8"
        style={{ background: "linear-gradient(135deg, color-mix(in srgb, var(--red) 13%, var(--surface)), var(--surface) 55%, color-mix(in srgb, var(--gold) 16%, var(--surface)))" }}>
        <span className="hanzi pointer-events-none absolute -right-3 top-6 select-none text-[7rem] font-bold leading-none text-[var(--red)] opacity-[0.08]" aria-hidden="true">世界</span>
        <div className="pointer-events-none absolute right-4 top-0 hidden sm:block"><Lantern small /></div>
        <Cloud className="animate-floaty pointer-events-none absolute bottom-4 right-6 w-24 opacity-70" />
        <span className="relative inline-flex items-center gap-2 rounded-full bg-[var(--surface)] px-4 py-1.5 text-xs font-extrabold uppercase tracking-[0.14em] text-[var(--red)] shadow-sm">
          <Compass size={15} /> World System
        </span>
        <h1 className="font-display relative mt-5 max-w-xl text-[clamp(2.1rem,7vw,3.4rem)] font-extrabold leading-[1.05]">
          Jelajahi Mandarin lewat <span className="text-[var(--red)]">dunia yang hidup</span>
        </h1>
        <p className="relative mt-3 max-w-xl leading-relaxed text-[var(--muted)]">
          Berkeliling dari world ke world, temui NPC, selesaikan quest, dan latih Mandarinmu
          di dalam skenario yang imersif.
        </p>
        <div className="relative mt-6 flex flex-col gap-2.5 min-[560px]:flex-row min-[560px]:flex-wrap">
          <button type="button" onClick={() => enter(villageDone ? 2 : 1)}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[var(--red)] px-6 font-extrabold text-white shadow-[0_14px_30px_var(--shadow)] transition hover:-translate-y-0.5">
            {villageDone ? "Masuk The Living Marketplace" : "Lanjutkan The Beginning Village"} <ArrowRight size={17} />
          </button>
          <button type="button"
            onClick={() => document.getElementById("world-progress")?.scrollIntoView({ behavior: "smooth", block: "center" })}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border-2 border-[var(--line)] bg-[var(--surface)] px-6 font-extrabold transition hover:border-[var(--gold)]">
            <MapPin size={17} className="text-[var(--red)]" /> Lihat Progres
          </button>
        </div>
      </section>

      <section id="world-progress" aria-label="Progres prototype"
        className="mt-5 rounded-[28px] border-2 border-[var(--line)] bg-[var(--surface)] p-5 shadow-[0_18px_40px_var(--shadow)] sm:p-6">
        <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[var(--muted)]">Prototype Progress</p>
        <p className="font-display mt-2 flex items-center gap-2 text-4xl font-extrabold leading-none text-[var(--red)]">
          <Sparkles size={30} className="text-[var(--gold-ink)]" /> {earnedExp} EXP
        </p>
        <p className="mt-2 text-sm font-semibold text-[var(--muted)]">
          Didapat dari quest yang selesai di prototype ini
          {villageDone ? " — The Beginning Village tuntas! 🎉" : ` · ${completed.size} dari ${VILLAGE_LOCATIONS.length} quest desa selesai.`}
        </p>
        <div className="mt-3 h-3 overflow-hidden rounded-full bg-[var(--surface2)]">
          <div className="h-full rounded-full bg-gradient-to-r from-[var(--gold)] to-[var(--red)] transition-all duration-500" style={{ width: `${villagePct}%` }} />
        </div>
      </section>

      <div className="mt-6 grid gap-5 md:grid-cols-2">
        {WORLDS.map((w) => {
          const available = isAvailable(w);
          const pct = progressOf(w);
          const prev = WORLDS[w.id - 2];
          const reqMet = w.id === 2 && villageDone;
          return (
            <article key={w.id}
              className={`overflow-hidden rounded-[28px] border-2 border-[var(--line)] bg-[var(--surface)] shadow-[0_18px_40px_var(--shadow)] ${w.id === 1 ? "md:col-span-2" : ""}`}>
              <div className="relative p-5 pb-4 sm:p-6 sm:pb-4"
                style={{ background: `linear-gradient(120deg, color-mix(in srgb, ${w.accent} 15%, var(--surface)), var(--surface))` }}>
                <span className="hanzi pointer-events-none absolute right-4 top-3 select-none text-5xl font-bold opacity-10" style={{ color: w.accent }} aria-hidden="true">{w.hanzi}</span>
                <div className="relative flex items-start justify-between gap-3">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl text-white" style={{ background: w.accent }}>
                    <w.icon size={24} />
                  </span>
                  {!available && (
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-[var(--line)] bg-[var(--surface)] text-[var(--muted)]" aria-label="Terkunci">
                      <Lock size={17} />
                    </span>
                  )}
                </div>
                <p className="relative mt-4 text-xs font-extrabold uppercase tracking-[0.16em]" style={{ color: w.accent }}>
                  World {w.id} · {w.level}
                </p>
                <h2 className="font-display relative mt-1 text-[clamp(1.5rem,5vw,2rem)] font-extrabold leading-tight">{w.name}</h2>
              </div>

              <div className="p-5 pt-4 sm:p-6 sm:pt-4">
                <span className={`inline-flex rounded-full px-3 py-1 text-[11px] font-extrabold uppercase tracking-wide ${
                  available ? "bg-[var(--surface2)] text-[var(--red)]" : "bg-[var(--surface2)] text-[var(--muted)]"}`}>
                  {available ? (pct >= 100 ? "Selesai" : "Tersedia") : "Terkunci"}
                </span>
                <p className="mt-3 leading-relaxed text-[var(--muted)]">{w.desc}</p>

                {available ? (
                  <button type="button" onClick={() => enter(w.id)}
                    className="mt-4 inline-flex min-h-12 items-center justify-center gap-2 rounded-full border-2 border-[var(--line)] bg-[var(--surface)] px-6 font-extrabold transition hover:-translate-y-0.5 hover:border-[var(--gold)]">
                    Masuk World <ArrowRight size={17} style={{ color: w.accent }} />
                  </button>
                ) : (
                  <button type="button" onClick={() => setLockedNotice(lockedNotice === w.id ? null : w.id)} aria-expanded={lockedNotice === w.id}
                    className="mt-4 inline-flex min-h-12 items-center justify-center gap-2 rounded-full border-2 border-[var(--line)] bg-[var(--surface2)] px-6 font-extrabold text-[var(--muted)] transition hover:border-[var(--gold)]">
                    <Lock size={16} /> Terkunci oleh progres
                  </button>
                )}

                <div className="mt-5 flex justify-between text-sm font-bold">
                  <span className="text-[var(--muted)]">Progres eksplorasi</span>
                  <span>{available ? `${pct}%` : "Terkunci"}</span>
                </div>
                <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-[var(--surface2)]">
                  <div className="h-full rounded-full transition-all duration-500" style={{ width: `${available ? pct : 0}%`, background: w.accent }} />
                </div>

                {available ? (
                  <p className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-sm font-semibold text-[var(--muted)]">
                    <span><strong className="text-[var(--ink)]">{w.regions}</strong> wilayah</span>
                    <span><strong className="text-[var(--ink)]">{w.locations}</strong> lokasi</span>
                    <span><strong className="text-[var(--ink)]">{w.exp}</strong> EXP tersedia</span>
                  </p>
                ) : (
                  <div className={`mt-4 rounded-2xl border-2 bg-[var(--surface2)] p-4 transition ${lockedNotice === w.id ? "border-[var(--gold)]" : "border-transparent"}`}>
                    <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[var(--muted)]">Syarat membuka</p>
                    <p className="mt-2 flex items-center gap-2.5 font-semibold text-[var(--muted)]">
                      <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${reqMet ? "border-[var(--teal)] bg-[var(--teal)] text-white" : "border-[var(--line)] bg-[var(--surface)] text-transparent"}`}>
                        <Check size={12} strokeWidth={3.5} />
                      </span>
                      Selesaikan {prev.name}
                    </p>
                    {lockedNotice === w.id && (
                      <p className="animate-pop mt-2.5 text-sm font-bold text-[var(--gold-ink)]">
                        Belum bisa masuk — tuntaskan dulu {prev.name}, baru world ini terbuka. 加油！
                      </p>
                    )}
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </main>
  );
}

/* ---------- page pendaftaran kursus: wishlist kelas intensive ---------- */
const CLASS_OPTIONS = [
  { id: "pemula", hanzi: "零", label: "Baru mulai dari nol", desc: "Belum pernah belajar Mandarin sama sekali" },
  { id: "dasar", hanzi: "基础", label: "Pernah belajar, belum konsisten", desc: "Sudah kenal dasar, tapi sering berhenti di tengah jalan" },
  { id: "menengah", hanzi: "进阶", label: "Sudah bisa dasar, ingin lebih lancar", desc: "Bisa kalimat sederhana dan mau naik level" },
  { id: "bingung", hanzi: "?", label: "Belum tahu levelku", desc: "Bantu pilihkan yang paling cocok untukku" },
];

function fitCanvasFont(ctx: CanvasRenderingContext2D, text: string, weight: number, family: string, startSize: number, maxWidth: number) {
  let size = startSize;
  ctx.font = `${weight} ${size}px ${family}`;
  while (ctx.measureText(text).width > maxWidth && size > 24) {
    size -= 2;
    ctx.font = `${weight} ${size}px ${family}`;
  }
}

function downloadRegistrationCard(entry: WishlistEntry) {
  const classLabel = CLASS_OPTIONS.find((c) => c.id === entry.classId)?.label ?? entry.classId;
  const dateLabel = new Date(entry.createdAt).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext("2d")!;
  const grad = ctx.createLinearGradient(0, 0, 1080, 1350);
  grad.addColorStop(0, "#E63A2E");
  grad.addColorStop(1, "#8F1D13");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1080, 1350);
  ctx.fillStyle = "rgba(255,233,168,.13)";
  ctx.beginPath(); ctx.arc(950, 170, 270, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "rgba(255,233,168,.09)";
  ctx.beginPath(); ctx.arc(110, 1190, 310, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "rgba(255,246,229,.08)";
  ctx.font = "700 400px 'Noto Sans SC', sans-serif";
  ctx.fillText("你好", 540, 760);
  ctx.fillStyle = "#FFFBF2";
  ctx.fillRect(80, 80, 120, 120);
  ctx.fillStyle = "#2B1A12";
  ctx.font = "700 76px 'Noto Sans SC', sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("你", 140, 168);
  ctx.textAlign = "left";
  ctx.fillStyle = "#FFF6E5";
  ctx.font = "800 62px 'Baloo 2', sans-serif";
  ctx.fillText("Mandaozi", 232, 158);
  ctx.fillStyle = "#FFC94D";
  ctx.font = "800 34px 'Plus Jakarta Sans', sans-serif";
  ctx.fillText("KARTU PENDAFTARAN", 80, 322);
  ctx.fillStyle = "#E9A820";
  ctx.fillRect(80, 350, 180, 8);
  ctx.fillStyle = "#FFF6E5";
  fitCanvasFont(ctx, entry.name, 800, "'Baloo 2', sans-serif", 88, 920);
  ctx.fillText(entry.name, 80, 472);
  const rows: [string, string][] = [
    ["Kelas yang diminati", classLabel],
    ["No. HP / WhatsApp", entry.phone],
    ["Tanggal daftar", dateLabel],
  ];
  if (entry.referralCode) rows.push(["Kode referral", entry.referralCode]);
  let y = 612;
  for (const [label, value] of rows) {
    ctx.fillStyle = "rgba(255,246,229,.7)";
    ctx.font = "700 30px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText(label.toUpperCase(), 80, y);
    ctx.fillStyle = "#FFF6E5";
    fitCanvasFont(ctx, value, 800, "'Plus Jakarta Sans', sans-serif", 46, 920);
    ctx.fillText(value, 80, y + 56);
    y += 140;
  }
  ctx.fillStyle = "rgba(255,246,229,.3)";
  ctx.fillRect(80, 1152, 920, 2);
  ctx.fillStyle = "rgba(255,246,229,.85)";
  ctx.font = "700 36px 'Plus Jakarta Sans', sans-serif";
  ctx.fillText("Belajar Mandarin, satu langkah setiap saat.", 80, 1218);
  ctx.fillStyle = "#FFC94D";
  ctx.font = "700 42px 'Noto Sans SC', sans-serif";
  ctx.fillText("慢慢来", 80, 1278);
  canvas.toBlob((blob) => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "kartu-pendaftaran-mandaozi.png";
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 4000);
  }, "image/png");
}

function KursusPage({ dark, setDark, onHome, onBack, onDashboard }: {
  dark: boolean;
  setDark: React.Dispatch<React.SetStateAction<boolean>>;
  onHome: () => void;
  onBack: () => void;
  onDashboard: () => void;
}) {
  const headerRef = useRef<HTMLElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [phone, setPhone] = useState("");
  const [classId, setClassId] = useState("");
  const [referral, setReferral] = useState("");
  const [referralState, setReferralState] = useState<"idle" | "checking" | "valid" | "invalid">("idle");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [saved, setSaved] = useState<WishlistEntry | null>(null);

  /* Dropdown: tutup saat klik di luar / tekan Esc */
  useEffect(() => {
    if (!menuOpen) return;
    const onPointer = (e: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setMenuOpen(false); };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  const goSection = (id: string) => {
    setMenuOpen(false);
    onHome();
    window.setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }), 80);
  };

  const checkReferral = async () => {
    const code = referral.trim().toUpperCase();
    if (!code) { setReferralState("idle"); return; }
    setReferralState("checking");
    try {
      const res = await client.checkReferral({ code });
      setReferralState(res.valid ? "valid" : "invalid");
    } catch {
      setReferralState("invalid");
    }
  };

  const resetForm = () => {
    setSaved(null);
    setName(""); setAge(""); setPhone(""); setClassId("");
    setReferral(""); setReferralState("idle");
    setErrors({}); setSubmitError("");
  };

  const submit = async () => {
    const errs: Record<string, string> = {};
    if (name.trim().length < 2) errs.name = "Isi nama lengkapmu dulu ya.";
    const ageNum = Number(age);
    if (!age || Number.isNaN(ageNum) || ageNum < 5 || ageNum > 100) errs.age = "Usia harus antara 5–100 tahun.";
    const phoneClean = phone.replace(/[\s-]/g, "");
    if (!/^(\+62|62|0)8\d{7,12}$/.test(phoneClean)) errs.phone = "Pakai No. HP aktif, contoh: 081234567890.";
    if (!classId) errs.classId = "Pilih kelas yang diminati.";
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;
    setSubmitting(true);
    setSubmitError("");
    try {
      const entry = await client.joinWishlist({
        name: name.trim(),
        age: ageNum,
        phone: phoneClean,
        classId: classId as "pemula" | "dasar" | "menengah" | "bingung",
        referralCode: referralState === "valid" ? referral.trim().toUpperCase() : "",
      });
      setSaved(entry);
      window.setTimeout(() => document.getElementById("kartu-pendaftaran")?.scrollIntoView({ behavior: "smooth" }), 80);
    } catch (err) {
      setSubmitError(err instanceof SdkRequestError ? err.message : "Ups, pendaftaran belum terkirim. Coba lagi ya.");
    } finally {
      setSubmitting(false);
    }
  };

  const fieldShell = "mt-2 flex items-center gap-2.5 rounded-2xl border-2 border-[var(--line)] bg-[var(--surface2)] px-4 transition focus-within:border-[var(--gold)]";
  const inputCls = "h-[52px] w-full min-w-0 bg-transparent text-[15px] font-semibold outline-none placeholder:text-[var(--muted)]";
  const errCls = "mt-1.5 block text-xs font-bold text-[var(--red)]";
  const filledCount = [name.trim(), age.trim(), phone.trim(), classId].filter(Boolean).length;

  const menuItems = [
    { label: "Beranda", icon: Home, action: () => goSection("atas") },
    { label: "Playground", icon: Gamepad2, action: () => goSection("playground") },
    { label: "Kelas Intensif", icon: GraduationCap, action: () => { setMenuOpen(false); onBack(); } },
    { label: "Dashboard", icon: LayoutDashboard, action: () => { setMenuOpen(false); onDashboard(); } },
    { label: "Tanya jawab", icon: MessageCircle, action: () => goSection("faq") },
  ];

  return (
    <>
      <header ref={headerRef} data-safe-area-sticky-top className="sticky z-40 border-b border-[var(--line)] backdrop-blur-md"
        style={{ top: "var(--safe-area-inset-top)", background: "var(--header)" }}>
        <div className="relative mx-auto flex max-w-6xl items-center gap-2 px-4 py-3 sm:px-6">
          <button type="button" onClick={onHome} className="flex min-h-11 items-center gap-2" aria-label="Mandaozi — ke beranda">
            <LogoMark className="text-[30px]" />
            <span className="font-display text-[22px] font-extrabold tracking-tight">Mandaozi</span>
          </button>
          <div className="ml-auto flex items-center gap-2">
            <button type="button" onClick={() => setDark((d) => !d)} aria-label={dark ? "Tema terang" : "Tema gelap"}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border-2 border-[var(--line)] bg-[var(--surface)] transition hover:border-[var(--gold)]">
              {dark ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <button type="button" onClick={onDashboard}
              className="inline-flex min-h-11 items-center rounded-full border-2 border-[var(--line)] bg-[var(--surface)] px-5 text-sm font-extrabold transition hover:border-[var(--gold)]">
              Masuk
            </button>
            <button type="button" onClick={() => setMenuOpen((o) => !o)} aria-expanded={menuOpen} aria-label={menuOpen ? "Tutup menu" : "Buka menu"}
              className={`flex h-11 w-11 items-center justify-center rounded-2xl border-2 transition ${
                menuOpen ? "border-[var(--red)] bg-[var(--red)] text-white" : "border-[var(--line)] bg-[var(--surface)] hover:border-[var(--gold)]"}`}>
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
          {menuOpen && (
            <nav aria-label="Menu pendaftaran" className="animate-menu absolute right-4 top-[calc(100%+8px)] z-10 w-[min(18rem,calc(100vw-2rem))] rounded-[24px] border-2 border-[var(--line)] bg-[var(--surface)] p-3 shadow-[0_28px_60px_var(--shadow)]">
              {menuItems.map((item) => (
                <button key={item.label} type="button" onClick={item.action}
                  className="flex min-h-[52px] w-full items-center gap-3 rounded-2xl px-3 text-left text-[15px] font-bold transition hover:bg-[var(--surface2)]">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--surface2)] text-[var(--gold-ink)]">
                    <item.icon size={19} />
                  </span>
                  {item.label}
                </button>
              ))}
            </nav>
          )}
        </div>
      </header>

      <main id="kursus" className="mx-auto max-w-4xl px-4 pb-20 pt-8 sm:px-6 sm:pt-12">
        {/* hero */}
        <section className="relative grid items-center gap-10 lg:grid-cols-2">
          <span className="hanzi pointer-events-none absolute -left-4 top-0 select-none text-[8rem] font-bold leading-none text-[var(--red)] opacity-[0.05]" aria-hidden="true">课程</span>
          <div className="pointer-events-none absolute right-0 top-0 hidden lg:block"><Lantern small /></div>
          <div className="pointer-events-none absolute left-0 top-0 hidden lg:block"><Lantern small delay="1.4s" /></div>
          <Cloud className="animate-floaty pointer-events-none absolute bottom-0 right-[36%] hidden w-24 opacity-70 lg:block" />
          <div className="relative">
            <span className="inline-flex items-center gap-2 rounded-full bg-[var(--surface2)] px-4 py-2 text-[11px] font-extrabold uppercase tracking-[0.18em] text-[var(--red)]">
              <span className="h-2 w-2 rounded-full bg-[var(--red)]" /> Mandarin Intensive Program
            </span>
            <h1 className="font-display mt-5 text-[clamp(2.2rem,7vw,3.6rem)] font-extrabold leading-[1.06] tracking-tight">
              Belajar Mandarin lebih <span className="text-[var(--red)]">terarah</span>. Hasil lebih terasa.
            </h1>
            <p className="mt-4 max-w-lg leading-relaxed text-[var(--muted)]">
              Mulai perjalanan Mandarin kamu dengan program intensive yang dirancang untuk
              membantu proses belajar lebih fokus, konsisten, dan terarah.
            </p>
            <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm font-bold">
              {["Belajar lebih fokus", "Pendampingan instructor", "Terstruktur"].map((c) => (
                <li key={c} className="flex items-center gap-1.5">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--teal)] text-white"><Check size={12} strokeWidth={3.5} /></span>
                  {c}
                </li>
              ))}
            </ul>
            <div className="mt-7 flex flex-col gap-3 min-[560px]:flex-row min-[560px]:flex-wrap">
              <button type="button" onClick={() => document.getElementById("form-wishlist")?.scrollIntoView({ behavior: "smooth" })}
                className="group inline-flex items-center justify-center gap-2 rounded-full bg-[var(--red)] px-7 py-3.5 font-extrabold text-white shadow-[0_14px_30px_var(--shadow)] transition hover:-translate-y-0.5">
                Amankan tempatku <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
              </button>
            </div>
            <p className="mt-3 text-sm font-semibold text-[var(--muted)]">Gratis masuk wishlist · Tanpa komitmen · Cukup 1 menit</p>
          </div>

          {/* kartu visual */}
          <div className="relative mx-auto w-full max-w-sm">
            <div aria-hidden="true" className="absolute -inset-4 rounded-[36px]"
              style={{ background: "radial-gradient(circle at 30% 20%, color-mix(in srgb, var(--gold) 30%, transparent), transparent 60%), radial-gradient(circle at 82% 85%, color-mix(in srgb, var(--red) 24%, transparent), transparent 55%)" }} />
            <div className="relative -rotate-2 rounded-[28px] border-2 border-[var(--line)] bg-[var(--surface)] p-6 shadow-[0_24px_50px_var(--shadow)]">
              <div className="flex items-center gap-2">
                <LogoMark className="text-[26px]" />
                <span className="font-display text-lg font-extrabold">Mandaozi</span>
                <span className="ml-auto flex items-center gap-1 rounded-full bg-[var(--surface2)] px-2.5 py-1 text-[11px] font-extrabold text-[var(--red)]">
                  <Flame size={12} /> 7 day streak
                </span>
              </div>
              <p className="hanzi mt-5 text-center text-[4.2rem] font-bold leading-none">你好</p>
              <p className="mt-2 text-center text-sm font-semibold text-[var(--muted)]">nǐ hǎo · hello</p>
              <div className="mt-5">
                <div className="flex justify-between text-xs font-extrabold">
                  <span>Daily Progress</span><span className="text-[var(--red)]">68%</span>
                </div>
                <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-[var(--surface2)]">
                  <div className="h-full w-[68%] rounded-full bg-gradient-to-r from-[var(--gold)] to-[var(--red)]" />
                </div>
              </div>
              <div className="mt-4 grid gap-2">
                {[
                  { hanzi: "汉字", label: "Hanzi Foundation", done: true },
                  { hanzi: "拼音", label: "Pinyin & Tones", done: true },
                  { hanzi: "词汇", label: "Vocabulary Practice", done: false },
                ].map((r) => (
                  <div key={r.label} className="flex items-center gap-2.5 rounded-xl border-2 border-[var(--line)] px-3 py-2">
                    <span className="hanzi text-sm font-bold text-[var(--gold-ink)]">{r.hanzi}</span>
                    <span className="flex-1 text-[13px] font-extrabold">{r.label}</span>
                    {r.done
                      ? <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[var(--teal)] text-white"><Check size={12} strokeWidth={3.5} /></span>
                      : <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[var(--gold)] text-[#3A2700]"><Play size={10} fill="currentColor" /></span>}
                  </div>
                ))}
              </div>
            </div>
            <span className="animate-floaty absolute -right-2 -top-4 flex items-center gap-1.5 rounded-full bg-[var(--surface)] px-3.5 py-2 text-xs font-extrabold text-[var(--red)] shadow-[0_12px_28px_var(--shadow)]">
              <Sparkles size={13} /> Your next learning journey
            </span>
            <span className="animate-floaty absolute -left-2 bottom-8 flex items-center gap-1.5 rounded-full bg-[var(--surface)] px-3.5 py-2 text-xs font-extrabold text-[var(--teal)] shadow-[0_12px_28px_var(--shadow)]" style={{ animationDelay: "1.3s" }}>
              <Check size={13} strokeWidth={3} /> Small steps, real progress
            </span>
          </div>
        </section>

        {/* form wishlist */}
        <section id="form-wishlist" className="relative mt-12 overflow-hidden rounded-[28px] border-2 border-[var(--line)] bg-[var(--surface)] p-5 shadow-[0_24px_50px_var(--shadow)] sm:p-7" aria-label="Formulir pendaftaran wishlist">
          <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-[var(--gold)] via-[var(--red)] to-[var(--gold)]" />
          {saved ? (
            <div className="animate-pop relative py-4 text-center">
              {PETALS.map((p, i) => (
                <span key={i} aria-hidden="true" className="animate-petal pointer-events-none absolute rounded-[70%_0_70%_0] bg-[var(--scene-blossom-deep)]"
                  style={{ left: p.left, top: p.top, width: p.size, height: p.size * 0.72, animationDelay: p.delay }} />
              ))}
              <span className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[var(--teal)] text-white"><Check size={30} strokeWidth={3} /></span>
              <h2 className="font-display mt-4 text-2xl font-extrabold">Kamu masuk wishlist!</h2>
              <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-[var(--muted)]">
                Kartu pendaftaranmu sudah siap di bawah — unduh dan simpan sebagai pengingat.
                Info kelas akan kami kirim ke <strong className="text-[var(--ink)] [overflow-wrap:anywhere]">{saved.phone}</strong>.
              </p>
              <div className="mx-auto mt-5 flex max-w-sm flex-col gap-2.5">
                <button type="button" onClick={() => document.getElementById("kartu-pendaftaran")?.scrollIntoView({ behavior: "smooth" })}
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[var(--red)] px-6 font-extrabold text-white shadow-[0_12px_28px_var(--shadow)]">
                  Lihat kartu pendaftaran <ArrowRight size={17} />
                </button>
                <button type="button" onClick={resetForm}
                  className="inline-flex min-h-12 items-center justify-center rounded-full border-2 border-[var(--line)] px-6 font-extrabold transition hover:border-[var(--gold)]">
                  Daftar dengan data lain
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="font-display text-2xl font-extrabold">Amankan tempatmu</h2>
                  <p className="mt-1 text-sm text-[var(--muted)]">Isi data singkat berikut — 1 menit saja, langsung masuk wishlist kelas.</p>
                </div>
                <div className="w-28 shrink-0 pt-1">
                  <p className="text-right text-xs font-extrabold text-[var(--red)]">{filledCount} / 4 terisi</p>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[var(--surface2)]">
                    <div className="h-full rounded-full bg-gradient-to-r from-[var(--gold)] to-[var(--red)] transition-all duration-500" style={{ width: `${(filledCount / 4) * 100}%` }} />
                  </div>
                </div>
              </div>
              <form noValidate className="mt-6 grid gap-5" onSubmit={(e) => { e.preventDefault(); void submit(); }}>
                <div>
                  <label htmlFor="wl-nama" className="text-sm font-extrabold">Nama lengkap</label>
                  <span className={fieldShell}>
                    <User size={17} className="shrink-0 text-[var(--muted)]" />
                    <input id="wl-nama" type="text" value={name} maxLength={100} autoComplete="name"
                      onChange={(e) => setName(e.target.value)} placeholder="Masukkan nama lengkap" className={inputCls} />
                  </span>
                  {errors.name && <span className={errCls}>{errors.name}</span>}
                </div>
                <div>
                  <label htmlFor="wl-usia" className="text-sm font-extrabold">Usia</label>
                  <span className={fieldShell}>
                    <Clock size={17} className="shrink-0 text-[var(--muted)]" />
                    <input id="wl-usia" type="number" inputMode="numeric" min={5} max={100} value={age}
                      onChange={(e) => setAge(e.target.value)} placeholder="Contoh: 18" className={inputCls} />
                  </span>
                  {errors.age && <span className={errCls}>{errors.age}</span>}
                </div>
                <div>
                  <label htmlFor="wl-hp" className="text-sm font-extrabold">No. HP / WhatsApp</label>
                  <span className={fieldShell}>
                    <Phone size={17} className="shrink-0 text-[var(--muted)]" />
                    <input id="wl-hp" type="tel" inputMode="numeric" value={phone} maxLength={20} autoComplete="tel"
                      onChange={(e) => setPhone(e.target.value)} placeholder="08xxxxxxxxxx" className={inputCls} />
                  </span>
                  {errors.phone && <span className={errCls}>{errors.phone}</span>}
                </div>
                <div>
                  <p className="text-sm font-extrabold" id="wl-kelas-label">Kelas yang diminati</p>
                  <div role="radiogroup" aria-labelledby="wl-kelas-label" className="mt-2 grid gap-2.5 sm:grid-cols-2">
                    {CLASS_OPTIONS.map((c) => {
                      const active = classId === c.id;
                      return (
                        <button key={c.id} type="button" role="radio" aria-checked={active} onClick={() => setClassId(c.id)}
                          className={`relative flex items-start gap-3 rounded-2xl border-2 p-4 text-left transition hover:-translate-y-0.5 ${
                            active ? "border-[var(--gold)] bg-[var(--surface)] shadow-[0_12px_28px_var(--shadow)]" : "border-[var(--line)] bg-[var(--surface2)]"}`}>
                          <span className={`hanzi flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-base font-bold ${active ? "bg-[var(--red)] text-white" : "bg-[var(--surface)] text-[var(--red)]"}`}>{c.hanzi}</span>
                          <span className="min-w-0 flex-1">
                            <span className="block text-[15px] font-extrabold leading-snug">{c.label}</span>
                            <span className="mt-0.5 block text-xs font-semibold leading-relaxed text-[var(--muted)]">{c.desc}</span>
                          </span>
                          <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 ${active ? "border-[var(--teal)] bg-[var(--teal)] text-white" : "border-[var(--line)] bg-[var(--surface)] text-transparent"}`}>
                            <Check size={14} strokeWidth={3.5} />
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  {errors.classId && <span className={errCls}>{errors.classId}</span>}
                </div>
                <div>
                  <label htmlFor="wl-referral" className="text-sm font-extrabold">Kode referral <span className="font-bold text-[var(--muted)]">Opsional</span></label>
                  <div className="mt-2 flex gap-2">
                    <span className={`${fieldShell} mt-0 min-w-0 flex-1`}>
                      <input id="wl-referral" type="text" value={referral} maxLength={30}
                        onChange={(e) => { setReferral(e.target.value); setReferralState("idle"); }}
                        placeholder="Punya kode referral?" className={inputCls} />
                    </span>
                    <button type="button" onClick={() => void checkReferral()} disabled={referralState === "checking"}
                      className="shrink-0 rounded-2xl border-2 border-[var(--line)] bg-[var(--surface)] px-5 text-sm font-extrabold text-[var(--red)] transition hover:border-[var(--gold)] disabled:opacity-60">
                      {referralState === "checking" ? "Mengecek…" : "Cek kode"}
                    </button>
                  </div>
                  {referralState === "valid" && (
                    <p className="mt-2 flex items-center gap-1.5 text-xs font-extrabold text-[var(--teal)]">
                      <Check size={14} strokeWidth={3} /> Kode valid — referralmu akan dicatat.
                    </p>
                  )}
                  {referralState === "invalid" && (
                    <p className="mt-2 text-xs font-bold text-[var(--red)]">Kode tidak ditemukan. Cek lagi ya, atau lanjut tanpa kode.</p>
                  )}
                  {referralState === "idle" && (
                    <p className="mt-2 text-xs font-semibold text-[var(--muted)]">Masukkan kode jika kamu memilikinya.</p>
                  )}
                </div>
                <div className="flex gap-3 rounded-2xl border-2 border-[var(--line)] bg-[var(--surface2)] p-4">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-[var(--gold)] text-[var(--gold-ink)]"><Info size={17} /></span>
                  <span>
                    <span className="block text-sm font-extrabold text-[var(--red)]">Informasi pendaftaran</span>
                    <span className="mt-0.5 block text-sm leading-relaxed text-[var(--muted)]">
                      Tanggal belajar dan informasi kelas akan dibagikan setelah proses pembayaran.
                      Pendaftaran ini merupakan pencatatan minat awal.
                    </span>
                  </span>
                </div>
                <button type="submit" disabled={submitting}
                  className="group inline-flex min-h-[56px] w-full items-center justify-center gap-2 rounded-2xl bg-[var(--red)] text-lg font-extrabold text-white shadow-[0_14px_30px_var(--shadow)] transition hover:-translate-y-0.5 disabled:opacity-60">
                  {submitting ? "Mengirim…" : <>Daftar ke Wishlist <ArrowRight size={19} className="transition-transform group-hover:translate-x-1.5" /></>}
                </button>
                {submitError && <p className="text-center text-sm font-bold text-[var(--red)]">{submitError}</p>}
                <p className="text-center text-xs font-semibold text-[var(--muted)]">
                  Data kamu hanya digunakan untuk keperluan informasi pendaftaran kelas.
                </p>
              </form>
            </>
          )}
        </section>

        {/* kenapa ikut kelas intensive */}
        <section className="relative mt-6 overflow-hidden rounded-[28px] border-2 border-[var(--line)] bg-[var(--surface)] p-5 shadow-[0_18px_40px_var(--shadow)] sm:p-7" aria-label="Kenapa ikut kelas intensive">
          <span className="hanzi pointer-events-none absolute -right-3 -top-4 select-none text-[8rem] font-bold leading-none text-[var(--red)] opacity-[0.05]" aria-hidden="true">为什么</span>
          <h2 className="font-display text-2xl font-extrabold">Kenapa ikut kelas intensive?</h2>
          <ul className="mt-5 grid gap-5">
            {[
              { icon: Target, hanzi: "目标", title: "Belajar lebih terarah", text: "Ikuti proses belajar dengan tujuan dan alur yang lebih jelas." },
              { icon: Sparkles, hanzi: "进步", title: "Fokus pada progres", text: "Bangun kebiasaan dan tingkatkan kemampuan secara bertahap." },
              { icon: Users, hanzi: "老师", title: "Didampingi instructor", text: "Dapatkan arahan selama mengikuti program pembelajaran." },
            ].map((b) => (
              <li key={b.title} className="group relative flex gap-4 overflow-hidden rounded-2xl border-2 border-transparent p-3 transition hover:border-[var(--line)] hover:bg-[var(--surface2)]">
                <span className="hanzi pointer-events-none absolute -right-1 -top-3 select-none text-6xl font-bold text-[var(--red)] opacity-[0.07]" aria-hidden="true">{b.hanzi}</span>
                <span className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--surface2)] text-[var(--red)] transition group-hover:bg-[var(--red)] group-hover:text-white">
                  <b.icon size={22} />
                </span>
                <span className="relative min-w-0">
                  <span className="font-display block text-lg font-extrabold leading-snug">{b.title}</span>
                  <span className="mt-0.5 block text-sm leading-relaxed text-[var(--muted)]">{b.text}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>

        {/* kartu pendaftaran */}
        <section id="kartu-pendaftaran" className="mt-6" aria-label="Kartu pendaftaran">
          {saved ? (
            <div className="animate-pop overflow-hidden rounded-[28px] border-2 border-[var(--line)] shadow-[0_24px_50px_var(--shadow)]"
              style={{ background: "linear-gradient(140deg, var(--red), var(--red-dark))" }}>
              <div className="relative p-6 text-white sm:p-8">
                <span className="hanzi pointer-events-none absolute -right-4 top-2 select-none text-[8rem] font-bold leading-none opacity-15" aria-hidden="true">你好</span>
                <div className="relative flex items-center gap-2.5">
                  <span className="hanzi flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--surface)] text-xl font-bold text-[var(--ink)]">你</span>
                  <span className="font-display text-xl font-extrabold">Mandaozi</span>
                </div>
                <p className="relative mt-6 text-[11px] font-extrabold uppercase tracking-[0.22em] text-[var(--gold)]">Kartu Pendaftaran</p>
                <p className="font-display relative mt-1.5 text-[clamp(1.9rem,7vw,2.6rem)] font-extrabold leading-tight [overflow-wrap:anywhere]">{saved.name}</p>
                <dl className="relative mt-5 grid gap-3.5 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="text-[11px] font-extrabold uppercase tracking-wider text-white/70">Kelas yang diminati</dt>
                    <dd className="mt-0.5 font-extrabold [overflow-wrap:anywhere]">{CLASS_OPTIONS.find((c) => c.id === saved.classId)?.label ?? saved.classId}</dd>
                  </div>
                  <div>
                    <dt className="text-[11px] font-extrabold uppercase tracking-wider text-white/70">No. HP / WhatsApp</dt>
                    <dd className="mt-0.5 font-extrabold [overflow-wrap:anywhere]">{saved.phone}</dd>
                  </div>
                  <div>
                    <dt className="text-[11px] font-extrabold uppercase tracking-wider text-white/70">Tanggal daftar</dt>
                    <dd className="mt-0.5 font-extrabold">{new Date(saved.createdAt).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}</dd>
                  </div>
                  {saved.referralCode && (
                    <div>
                      <dt className="text-[11px] font-extrabold uppercase tracking-wider text-white/70">Kode referral</dt>
                      <dd className="mt-0.5 font-extrabold [overflow-wrap:anywhere]">{saved.referralCode}</dd>
                    </div>
                  )}
                </dl>
                <p className="relative mt-7 border-t border-white/25 pt-4 text-sm font-bold text-white/85">
                  Belajar Mandarin, satu langkah setiap saat. <span className="hanzi">慢慢来</span>
                </p>
              </div>
            </div>
          ) : (
            <div className="rounded-[28px] border-2 border-dashed border-[var(--line)] bg-[var(--surface)] px-6 py-12 text-center">
              <span className="hanzi mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--surface2)] text-2xl font-bold text-[var(--red)]">文</span>
              <p className="font-display mt-4 text-xl font-extrabold">Kartu pendaftaran</p>
              <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-[var(--muted)]">
                Setelah kamu mendaftar, kartu pendaftaranmu akan muncul di sini dan bisa diunduh sebagai gambar.
              </p>
            </div>
          )}
          {saved && (
            <div className="mt-4 flex flex-col items-center gap-2">
              <button type="button" onClick={() => downloadRegistrationCard(saved)}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[var(--gold)] px-7 font-extrabold text-[#3A2700] shadow-[0_12px_28px_var(--shadow)] transition hover:-translate-y-0.5">
                <Download size={17} /> Unduh kartu (PNG)
              </button>
              <p className="text-xs font-semibold text-[var(--muted)]">Simpan kartu ini sebagai pengingat tempatmu di wishlist.</p>
            </div>
          )}
        </section>
      </main>
    </>
  );
}

type DashTab = "dashboard" | "latihan" | "world" | "kamus" | "lainnya";
const DASH_TABS: { id: DashTab; label: string; icon: typeof Home; hanzi: string; desc: string }[] = [
  { id: "dashboard", label: "Dashboard", icon: Home, hanzi: "主页", desc: "Pusat kendali belajarmu hari ini." },
  { id: "latihan", label: "Latihan", icon: Gamepad2, hanzi: "练习", desc: "Area latihan dummy — membaca, mendengar, menulis." },
  { id: "world", label: "World", icon: Globe2, hanzi: "世界", desc: "Jelajahi Mandarin lewat dunia yang hidup — NPC, quest, dan EXP." },
  { id: "kamus", label: "Kamus", icon: BookOpen, hanzi: "词典", desc: "Kamus dummy — cari hanzi, pinyin, dan artinya." },
  { id: "lainnya", label: "Lainnya", icon: MoreHorizontal, hanzi: "更多", desc: "Menu lainnya dummy — profil, pengaturan, dan bantuan." },
];
const DUMMY_ITEMS: Record<DashTab, { title: string; hanzi: string; meta: string }[]> = {
  dashboard: [],
  latihan: [
    { title: "Latihan Nada", hanzi: "声调", meta: "Dummy · dengar & tebak nada" },
    { title: "Latihan Goresan", hanzi: "笔画", meta: "Dummy · tulis mengikuti panduan" },
    { title: "Kuis Kosakata", hanzi: "词汇", meta: "Dummy · tebak arti kata" },
  ],
  world: [],
  kamus: [
    { title: "Cari Hanzi", hanzi: "汉字", meta: "Dummy · contoh: 爱" },
    { title: "Cari Pinyin", hanzi: "拼音", meta: "Dummy · contoh: ài" },
    { title: "Kata Favorit", hanzi: "收藏", meta: "Dummy · 0 tersimpan" },
  ],
  lainnya: [
    { title: "Profil Cultivator", hanzi: "我", meta: "Dummy · Qi Refining" },
    { title: "Pengaturan", hanzi: "设置", meta: "Dummy · tema & bahasa" },
    { title: "Bantuan", hanzi: "帮助", meta: "Dummy · FAQ & kontak" },
  ],
};

function Dashboard({ dark, setDark, mode, setMode, onHome }: {
  dark: boolean;
  setDark: React.Dispatch<React.SetStateAction<boolean>>;
  mode: Mode;
  setMode: React.Dispatch<React.SetStateAction<Mode>>;
  onHome: () => void;
}) {
  const [dashTab, setDashTab] = useState<DashTab>("dashboard");
  const [worldEntered, setWorldEntered] = useState<number | null>(null);
  const [completedQuests, setCompletedQuests] = useState<Set<string>>(new Set());
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [done, setDone] = useState<Set<string>>(new Set());
  const today = new Date();
  const todayKey = dateKey(today.getFullYear(), today.getMonth(), today.getDate());
  const [monthCursor, setMonthCursor] = useState({ year: today.getFullYear(), month: today.getMonth() });
  const [history, setHistory] = useState<Record<string, LearningDay>>({});
  const [selectedDate, setSelectedDate] = useState(todayKey);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [historyError, setHistoryError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const loadedTodayRef = useRef(false);
  const modes: { id: Mode; label: string; icon: typeof BookOpen; hanzi: string }[] = [
    { id: "baca", label: "Membaca", icon: BookOpen, hanzi: "读" },
    { id: "dengar", label: "Mendengar", icon: Ear, hanzi: "听" },
    { id: "tulis", label: "Menulis", icon: PenLine, hanzi: "写" },
  ];
  const xp = MISSIONS.filter((m) => done.has(m.id)).reduce((s, m) => s + m.xp, 0);
  const maxXp = MISSIONS.reduce((s, m) => s + m.xp, 0);
  const pct = Math.round((xp / maxXp) * 100);
  /* Muat history bulan yang ditampilkan; misi hari ini dipulihkan dari data tersimpan */
  useEffect(() => {
    let cancelled = false;
    setHistoryLoading(true);
    client.getLearningMonth({ month: monthKey(monthCursor.year, monthCursor.month) })
      .then((days) => {
        if (cancelled) return;
        const map: Record<string, LearningDay> = {};
        for (const d of days) map[d.date] = d;
        setHistory(map);
        setHistoryError("");
        if (!loadedTodayRef.current) {
          const savedToday = map[todayKey];
          if (savedToday) {
            setDone(new Set(savedToday.missions.filter((id) => MISSIONS.some((m) => m.id === id))));
          }
          loadedTodayRef.current = true;
        }
      })
      .catch((err) => {
        if (cancelled) return;
        setHistoryError(err instanceof SdkRequestError ? err.message : "History belum bisa dimuat. Coba lagi ya.");
      })
      .finally(() => { if (!cancelled) setHistoryLoading(false); });
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [monthCursor.year, monthCursor.month, reloadKey]);

  const toggle = (id: string) => {
    if (historyLoading && !loadedTodayRef.current) return;
    const prevDone = done;
    const prevRecord = history[todayKey];
    const next = new Set(done);
    if (next.has(id)) next.delete(id); else next.add(id);
    setDone(next);
    setSaveError("");
    const nextXp = MISSIONS.filter((m) => next.has(m.id)).reduce((s, m) => s + m.xp, 0);
    const record: LearningDay = { date: todayKey, xp: nextXp, targetXp: maxXp, missions: [...next] };
    const viewingTodayMonth =
      monthCursor.year === today.getFullYear() && monthCursor.month === today.getMonth();
    if (viewingTodayMonth) setHistory((h) => ({ ...h, [todayKey]: record }));
    void client.saveLearningDay(record)
      .then((saved) => {
        if (viewingTodayMonth) setHistory((h) => ({ ...h, [todayKey]: saved }));
      })
      .catch((err) => {
        setDone(prevDone);
        if (viewingTodayMonth) {
          setHistory((h) => {
            const copy = { ...h };
            if (prevRecord) copy[todayKey] = prevRecord; else delete copy[todayKey];
            return copy;
          });
        }
        setSaveError(err instanceof SdkRequestError ? err.message : "XP hari ini belum tersimpan. Coba lagi ya.");
      });
  };

  const changeMonth = (year: number, month: number) => {
    setMonthCursor({ year, month });
    setSelectedDate(
      year === today.getFullYear() && month === today.getMonth() ? todayKey : dateKey(year, month, 1),
    );
  };

  const activeTab = DASH_TABS.find((t) => t.id === dashTab)!;
  const pickTab = (id: DashTab) => {
    setDashTab(id);
    if (id === "world") setWorldEntered(null);
    setDrawerOpen(false);
    window.scrollTo(0, 0);
  };

  const sidebarBody = (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2.5 px-4 pb-4 pt-2">
        <LogoMark className="text-[30px]" />
        <span className="font-display text-xl font-extrabold tracking-tight">Mandaozi</span>
        <span className="ml-auto rounded-full bg-[var(--surface2)] px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide text-[var(--gold-ink)]">Dummy</span>
      </div>
      <button type="button" onClick={onHome}
        className="mx-3 mb-3 inline-flex min-h-11 items-center gap-1.5 rounded-2xl border-2 border-[var(--line)] bg-[var(--surface)] px-4 text-sm font-extrabold transition hover:border-[var(--gold)]">
        <ArrowRight size={16} className="-scale-x-100" /> Beranda
      </button>
      <nav aria-label="Navigasi dashboard" className="grid gap-1 px-3">
        {DASH_TABS.map((t) => {
          const active = dashTab === t.id;
          return (
            <button key={t.id} type="button" onClick={() => pickTab(t.id)} aria-current={active ? "page" : undefined}
              className={`flex min-h-[52px] items-center gap-3 rounded-2xl px-3 text-left text-[15px] font-bold transition ${
                active ? "bg-[var(--red)] text-white shadow-[0_10px_24px_var(--shadow)]" : "hover:bg-[var(--surface2)]"}`}>
              <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${active ? "bg-white/20" : "bg-[var(--surface2)] text-[var(--gold-ink)]"}`}>
                <t.icon size={19} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate">{t.label}</span>
                <span className={`hanzi block text-xs ${active ? "text-white/80" : "text-[var(--muted)]"}`}>{t.hanzi}</span>
              </span>
              {active && <span className="h-2 w-2 shrink-0 rounded-full bg-[var(--gold)]" />}
            </button>
          );
        })}
      </nav>
      <div className="mt-auto grid gap-1 px-3 pb-4 pt-4">
        <button type="button" onClick={() => pickTab("lainnya")}
          className="flex min-h-[48px] items-center gap-3 rounded-2xl px-3 text-left text-sm font-bold hover:bg-[var(--surface2)]">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--surface2)] text-[var(--gold-ink)]"><User size={18} /></span>
          Profil dummy
        </button>
        <button type="button" onClick={() => pickTab("lainnya")}
          className="flex min-h-[48px] items-center gap-3 rounded-2xl px-3 text-left text-sm font-bold hover:bg-[var(--surface2)]">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--surface2)] text-[var(--gold-ink)]"><Settings size={18} /></span>
          Pengaturan dummy
        </button>
        <p className="px-3 pt-2 text-[11px] font-semibold leading-relaxed text-[var(--muted)]">
          Item di sidebar ini masih dummy — belum terhubung ke halaman asli.
        </p>
      </div>
    </div>
  );

  return (
    <div className="lg:flex">
      {/* Sidebar desktop */}
      <aside className="sticky top-[var(--safe-area-inset-top)] hidden h-[calc(100dvh-var(--safe-area-inset-top))] w-64 shrink-0 overflow-y-auto border-r-2 border-[var(--line)] bg-[var(--surface)] lg:block" aria-label="Sidebar dashboard">
        {sidebarBody}
      </aside>

      {/* Drawer mobile */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 pt-[max(1rem,var(--safe-area-inset-top))]" role="dialog" aria-label="Menu dashboard">
          <div className="flex min-h-full items-stretch justify-start p-0">
            <div className="animate-pop w-[min(19rem,88vw)] border-r-2 border-[var(--line)] bg-[var(--surface)] py-4 shadow-[0_24px_50px_var(--shadow)]">
              <div className="flex justify-end px-3 pb-1">
                <button type="button" onClick={() => setDrawerOpen(false)} aria-label="Tutup menu"
                  className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-[var(--line)] bg-[var(--surface2)]"><X size={18} /></button>
              </div>
              {sidebarBody}
            </div>
            <button type="button" aria-label="Tutup menu" onClick={() => setDrawerOpen(false)} className="flex-1" />
          </div>
        </div>
      )}

      <div className="min-w-0 flex-1">
      <header data-safe-area-sticky-top className="sticky z-40 border-b border-[var(--line)] backdrop-blur-md"
        style={{ top: "var(--safe-area-inset-top)", background: "var(--header)" }}>
        <div className="mx-auto flex max-w-6xl items-center gap-2 px-4 py-3 sm:px-6">
          <button type="button" onClick={() => setDrawerOpen(true)} aria-label="Buka menu dashboard"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border-2 border-[var(--line)] bg-[var(--surface)] transition hover:border-[var(--gold)] lg:hidden">
            <Menu size={22} />
          </button>
          <button type="button" onClick={onHome}
            className="hidden min-h-11 items-center gap-1.5 rounded-full border-2 border-[var(--line)] bg-[var(--surface)] px-4 text-sm font-extrabold transition hover:border-[var(--gold)] sm:inline-flex lg:hidden">
            <ArrowRight size={16} className="-scale-x-100" /> Beranda
          </button>
          <span className="flex items-center gap-2">
            <LogoMark className="text-[28px]" />
            <span className="font-display text-xl font-extrabold tracking-tight">Mandaozi</span>
            <span className="hidden rounded-full bg-[var(--surface2)] px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide text-[var(--gold-ink)] min-[420px]:inline">Dashboard</span>
          </span>
          <span className="ml-auto flex items-center gap-2">
            <span className="relative flex h-11 w-11 items-center justify-center rounded-full border-2 border-[var(--line)] bg-[var(--surface)]" aria-label="Profil dummy Cultivator">
              <User size={20} />
              <span className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full border-2 border-[var(--surface)] bg-[var(--teal)]" />
            </span>
            <button type="button" onClick={() => setDark((d) => !d)} aria-label={dark ? "Tema terang" : "Tema gelap"}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border-2 border-[var(--line)] bg-[var(--surface)] transition hover:border-[var(--gold)]">
              {dark ? <Sun size={20} /> : <Moon size={20} />}
            </button>
          </span>
        </div>
      </header>

      {dashTab === "world" ? (
        <WorldPage entered={worldEntered} setEntered={setWorldEntered}
          completed={completedQuests} setCompleted={setCompletedQuests} />
      ) : dashTab !== "dashboard" ? (
        <main className="mx-auto max-w-2xl px-4 pb-28 pt-10 sm:px-6 lg:pb-16">
          <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[var(--gold-ink)]">Halaman dummy</p>
          <h1 className="font-display mt-2 text-[clamp(2rem,6vw,3rem)] font-extrabold leading-tight">
            {activeTab.label} <span className="hanzi text-[var(--red)]">{activeTab.hanzi}</span>
          </h1>
          <p className="mt-2 text-[var(--muted)]">{activeTab.desc}</p>
          <ul className="mt-8 grid gap-3">
            {DUMMY_ITEMS[dashTab].map((item) => (
              <li key={item.title}>
                <button type="button" onClick={() => setDashTab("dashboard")}
                  className="flex w-full items-center gap-4 rounded-[24px] border-2 border-[var(--line)] bg-[var(--surface)] p-4 text-left shadow-[0_12px_28px_var(--shadow)] transition hover:-translate-y-0.5 hover:border-[var(--gold)]">
                  <span className="hanzi flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--surface2)] text-lg font-bold text-[var(--gold-ink)]">{item.hanzi}</span>
                  <span className="min-w-0 flex-1">
                    <span className="font-display block text-lg font-extrabold leading-tight">{item.title}</span>
                    <span className="text-sm font-semibold text-[var(--muted)]">{item.meta}</span>
                  </span>
                  <ArrowRight size={18} className="shrink-0 text-[var(--red)]" />
                </button>
              </li>
            ))}
          </ul>
          <button type="button" onClick={() => setDashTab("dashboard")}
            className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-full bg-[var(--red)] px-6 font-extrabold text-white shadow-[0_12px_28px_var(--shadow)]">
            <Home size={17} /> Kembali ke Dashboard
          </button>
        </main>
      ) : (
      <main className="mx-auto max-w-2xl px-4 pb-28 pt-10 sm:px-6 lg:pb-16">
        <h1 className="font-display text-[clamp(2rem,6vw,3rem)] font-extrabold leading-tight">Dashboard</h1>
        <p className="mt-2 text-[var(--muted)]">
          Satu fokus hari ini: selesaikan misimu. <span className="hanzi font-bold text-[var(--ink)]">加油！</span>
        </p>

        {/* progres hari ini */}
        <div className="mt-8 rounded-[28px] border-2 border-[var(--line)] bg-[var(--surface)] p-5 shadow-[0_24px_50px_var(--shadow)] sm:p-6">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--red)] text-white"><Flame size={24} /></span>
            <span>
              <span className="font-display block text-2xl font-extrabold leading-none">7 day streak</span>
              <span className="text-xs font-bold text-[var(--muted)]">jaga apinya tetap menyala</span>
            </span>
            <span className="ml-auto text-right">
              <span className="font-display block text-2xl font-extrabold leading-none text-[var(--red)]">{xp} XP</span>
              <span className="text-xs font-bold text-[var(--muted)]">dari {maxXp} XP hari ini</span>
            </span>
          </div>
          <div className="mt-4 h-3.5 overflow-hidden rounded-full bg-[var(--surface2)]">
            <div className="h-full rounded-full bg-gradient-to-r from-[var(--gold)] to-[var(--red)] transition-all duration-500" style={{ width: `${pct}%` }} />
          </div>
          <p className="mt-2 text-sm font-semibold text-[var(--muted)]">
            {done.size === MISSIONS.length
              ? "Semua misi selesai! 🎉 Besok lanjut lagi."
              : `${done.size} dari ${MISSIONS.length} misi selesai — ${pct}%`}
          </p>
        </div>

        {/* misi hari ini */}
        <h2 className="font-display mt-10 text-2xl font-extrabold">Misi hari ini</h2>
        <ul className="mt-4 grid gap-2.5">
          {MISSIONS.map((m) => {
            const isDone = done.has(m.id);
            return (
              <li key={m.id}>
                <button type="button" onClick={() => toggle(m.id)} aria-pressed={isDone}
                  disabled={historyLoading && !loadedTodayRef.current}
                  className={`flex w-full items-center gap-3 rounded-2xl border-2 p-4 text-left transition disabled:opacity-60 ${
                    isDone ? "border-[var(--teal)] bg-[var(--surface2)]" : "border-[var(--line)] bg-[var(--surface)] hover:border-[var(--gold)]"}`}>
                  <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 ${
                    isDone ? "border-[var(--teal)] bg-[var(--teal)] text-white" : "border-[var(--line)] text-transparent"}`}>
                    <Check size={18} />
                  </span>
                  <span className="hanzi text-lg font-bold text-[var(--gold-ink)]">{m.hanzi}</span>
                  <span className={`flex-1 font-bold ${isDone ? "text-[var(--muted)] line-through" : ""}`}>{m.label}</span>
                  <span className="rounded-full bg-[var(--surface2)] px-2.5 py-1 text-xs font-extrabold text-[var(--red)]">+{m.xp} XP</span>
                </button>
              </li>
            );
          })}
        </ul>

        {/* kalender history pembelajaran */}
        <LearningCalendar
          year={monthCursor.year}
          month={monthCursor.month}
          history={history}
          selectedDate={selectedDate}
          onSelectDate={setSelectedDate}
          onMonthChange={changeMonth}
          todayKey={todayKey}
          targetXp={maxXp}
          loading={historyLoading}
          error={historyError}
          onRetry={() => setReloadKey((k) => k + 1)}
        />
        {saveError && <p className="mt-3 text-center text-sm font-bold text-[var(--red)]">{saveError}</p>}

        {/* latihan */}
        <h2 className="font-display mt-12 text-center text-[clamp(1.7rem,5vw,2.4rem)] font-extrabold leading-tight">
          Latihan <span className="text-[var(--red)]">sekarang</span>
        </h2>
        <div className="mx-auto mt-7 flex max-w-lg rounded-full border-2 border-[var(--line)] bg-[var(--surface)] p-1.5" role="tablist" aria-label="Mode latihan">
          {modes.map((m) => (
            <button key={m.id} type="button" role="tab" aria-selected={mode === m.id} onClick={() => setMode(m.id)}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-full px-2 py-2.5 text-sm font-extrabold transition ${mode === m.id ? "bg-[var(--red)] text-white shadow-[0_8px_20px_var(--shadow)]" : "text-[var(--muted)] hover:text-[var(--ink)]"}`}>
              <m.icon size={16} />
              <span className="hidden min-[420px]:inline">{m.label}</span>
              <span className="hanzi min-[420px]:hidden">{m.hanzi}</span>
            </button>
          ))}
        </div>
        <div key={mode} className="animate-pop mt-9">
          {mode === "baca" && <Baca />}
          {mode === "dengar" && <Dengar />}
          {mode === "tulis" && <Tulis />}
        </div>
      </main>
      )}

      {/* Bottom nav mobile */}
      <nav aria-label="Navigasi bawah dashboard" className="fixed inset-x-0 bottom-0 z-40 border-t-2 border-[var(--line)] bg-[var(--surface)]/95 backdrop-blur-md lg:hidden" style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}>
        <div className="mx-auto grid max-w-lg grid-cols-5">
          {DASH_TABS.map((t) => {
            const active = dashTab === t.id;
            return (
              <button key={t.id} type="button" onClick={() => pickTab(t.id)} aria-current={active ? "page" : undefined}
                className={`flex min-h-[60px] flex-col items-center justify-center gap-0.5 text-[11px] font-extrabold ${active ? "text-[var(--red)]" : "text-[var(--muted)]"}`}>
                <t.icon size={21} />
                <span className="max-w-full truncate px-1">{t.label}</span>
                {active && <span className="h-1 w-6 rounded-full bg-[var(--red)]" />}
              </button>
            );
          })}
        </div>
      </nav>
      </div>
    </div>
  );
}

/* ---------- app ---------- */
export default function App() {
  const [dark, setDark] = useState(false);
  const [lang, setLang] = useState<Lang>("id");
  const [mode, setMode] = useState<Mode>("baca");
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [track, setTrack] = useState(0);
  const [view, setView] = useState<"landing" | "dashboard" | "kursus">(
    () => window.location.hash === "#dashboard" ? "dashboard"
      : window.location.hash === "#kursus" ? "kursus" : "landing",
  );
  const goDashboard = () => {
    setView("dashboard");
    window.location.hash = "dashboard";
    window.scrollTo(0, 0);
  };
  const goHome = () => {
    setView("landing");
    window.location.hash = "atas";
    window.scrollTo(0, 0);
  };
  const goKursus = () => {
    setView("kursus");
    window.location.hash = "kursus";
    window.scrollTo(0, 0);
  };
  const goKelas = () => {
    setView("landing");
    window.location.hash = "kelas";
    window.setTimeout(() => document.getElementById("kelas")?.scrollIntoView({ behavior: "smooth" }), 50);
  };
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
  }, [dark]);

  const modes: { id: Mode; label: string; icon: typeof BookOpen; hanzi: string }[] = [
    { id: "baca", label: "Membaca", icon: BookOpen, hanzi: "读" },
    { id: "dengar", label: "Mendengar", icon: Ear, hanzi: "听" },
    { id: "tulis", label: "Menulis", icon: PenLine, hanzi: "写" },
  ];

  return (
    <div data-safe-area-inset-root className="min-h-screen overflow-x-clip bg-[var(--bg)] text-[var(--ink)]"
      style={{ boxSizing: "border-box", paddingTop: "var(--safe-area-inset-top)" }}>
      {view === "dashboard" ? (
        <Dashboard dark={dark} setDark={setDark} mode={mode} setMode={setMode} onHome={goHome} />
      ) : view === "kursus" ? (
        <KursusPage dark={dark} setDark={setDark} onHome={goHome} onBack={goKelas} onDashboard={goDashboard} />
      ) : (
        <>

      <Navbar dark={dark} setDark={setDark} lang={lang} setLang={setLang} onDashboard={goDashboard} onKursus={goKursus} />

      {/* hero */}
      <section id="atas" className="relative overflow-hidden">
        <span className="hanzi pointer-events-none absolute right-0 top-16 select-none text-[11rem] font-bold leading-none text-[var(--red)] opacity-[0.06] sm:text-[20rem]" aria-hidden="true">学</span>
        <span className="hanzi pointer-events-none absolute left-0 bottom-24 select-none text-[8rem] font-bold leading-none text-[var(--gold)] opacity-[0.08] sm:text-[15rem]" aria-hidden="true">中文</span>
        <Pagoda className="pointer-events-none absolute -right-6 bottom-10 w-36 opacity-[0.10] sm:right-10 sm:w-52" />
        <Pagoda className="pointer-events-none absolute -left-10 bottom-16 hidden w-32 opacity-[0.07] lg:block" />
        <div className="pointer-events-none absolute left-3 top-0 sm:left-10"><Lantern /></div>
        <div className="pointer-events-none absolute right-3 top-0 sm:right-10"><Lantern delay="1.2s" /></div>
        <div className="pointer-events-none absolute left-[22%] top-0 hidden md:block"><Lantern small delay=".6s" /></div>
        <div className="pointer-events-none absolute right-[22%] top-0 hidden md:block"><Lantern small delay="1.8s" /></div>
        <Cloud className="animate-floaty pointer-events-none absolute left-[8%] top-36 w-28 opacity-80" />
        <Cloud className="animate-floaty pointer-events-none absolute right-[7%] top-52 w-24 opacity-70" style={{ animationDelay: "1.4s" }} />

        <div className="relative mx-auto max-w-4xl px-4 pb-14 pt-16 text-center sm:px-6 sm:pt-24">
          <span className="inline-flex -rotate-2 items-center gap-2 rounded-full border-2 border-dashed border-[var(--gold)] bg-[var(--surface)] px-4 py-1.5 text-xs font-extrabold uppercase tracking-wide text-[var(--gold-ink)] sm:text-sm">
            <Sparkles size={15} /> Platform belajar Mandarin
          </span>
          <h1 className="font-display mt-6 text-[clamp(2.6rem,9vw,5.4rem)] font-extrabold leading-[1.02] tracking-tight">
            Belajar{" "}
            <span className="relative inline-block whitespace-nowrap text-[var(--red)]">
              Mandarin
              <svg viewBox="0 0 300 22" className="absolute -bottom-2 left-0 w-full" aria-hidden="true" preserveAspectRatio="none">
                <path d="M4 16 Q150 2 296 12" fill="none" stroke="var(--gold)" strokeWidth="9" strokeLinecap="round" />
              </svg>
            </span>
            <br />Lebih Terarah
          </h1>
          <p className="mx-auto mt-7 max-w-2xl text-base leading-relaxed text-[var(--muted)] sm:text-lg">
            Pahami materinya, berlatih dengan fokus, dan lihat progresmu secara jelas —
            dari hanzi pertama sampai berani ngobrol. <span className="hanzi font-bold text-[var(--ink)]">加油！</span>
          </p>
          <div className="mx-auto mt-8 flex w-full max-w-md flex-col gap-3 min-[560px]:max-w-none min-[560px]:flex-row min-[560px]:flex-wrap min-[560px]:items-center min-[560px]:justify-center">
            <button type="button" onClick={goDashboard} className="inline-flex items-center justify-center gap-2 rounded-full bg-[var(--red)] px-7 py-3.5 font-extrabold text-white shadow-[0_14px_30px_var(--shadow)] transition hover:-translate-y-0.5">
              Mulai belajar lewat web <ArrowRight size={18} />
            </button>
            <a href="#kenapa" className="inline-flex items-center justify-center rounded-full border-2 border-[var(--line)] bg-[var(--surface)] px-7 py-3.5 font-extrabold transition hover:border-[var(--gold)]">
              Kenapa Mandaozi?
            </a>
          </div>
          <div className="mt-7">
            <StoreButtons />
          </div>
          <p className="mt-4 flex items-center justify-center gap-2 text-sm font-semibold text-[var(--muted)]">
            <Smartphone size={16} className="text-[var(--gold-ink)]" />
            Sementara itu, mulai belajar dari web saja.
          </p>

          {/* progress ticket */}
          <div className="relative mx-auto mt-12 max-w-2xl rotate-[-1deg] rounded-[28px] border-2 border-[var(--line)] bg-[var(--surface)] p-5 text-left shadow-[0_24px_50px_var(--shadow)] sm:p-6">
            <span className="absolute -top-3.5 right-6 rotate-3 rounded-full bg-[var(--gold)] px-3.5 py-1 text-xs font-extrabold text-[#3A2700]">
              <span className="hanzi">今天</span> · hari ini
            </span>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
              <div className="flex items-center gap-3">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--red)] text-white"><Flame size={24} /></span>
                <span>
                  <span className="font-display block text-2xl font-extrabold leading-none">7 day streak</span>
                  <span className="text-xs font-bold text-[var(--muted)]">seminggu tanpa putus!</span>
                </span>
              </div>
              <div className="min-w-[180px] flex-1">
                <div className="flex justify-between text-xs font-extrabold">
                  <span>Daily Progress</span><span className="text-[var(--red)]">68%</span>
                </div>
                <div className="mt-1.5 h-3.5 overflow-hidden rounded-full bg-[var(--surface2)]">
                  <div className="h-full w-[68%] rounded-full bg-gradient-to-r from-[var(--gold)] to-[var(--red)]" />
                </div>
                <div className="mt-2 flex gap-1" aria-hidden="true">
                  {["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"].map((d, i) => (
                    <span key={d} className={`flex-1 rounded-md py-0.5 text-center text-[10px] font-extrabold ${i < 5 ? "bg-[var(--teal)] text-white" : i === 5 ? "bg-[var(--gold)] text-[#3A2700]" : "bg-[var(--surface2)] text-[var(--muted)]"}`}>{d}</span>
                  ))}
                </div>
              </div>
            </div>
            <div className="mt-5 grid gap-2 sm:grid-cols-3">
              {TRACKS.map((t, i) => (
                <button key={t.name} type="button" onClick={() => setTrack(i)}
                  className={`rounded-2xl border-2 p-3 text-left transition ${track === i ? "border-[var(--gold)] bg-[var(--surface2)]" : "border-[var(--line)] hover:border-[var(--gold)]"}`}>
                  <span className="flex items-center justify-between">
                    <span className="hanzi text-lg font-bold" style={{ color: t.color }}>{t.hanzi}</span>
                    <span className="text-xs font-extrabold" style={{ color: t.color }}>{t.pct}%</span>
                  </span>
                  <span className="mt-0.5 block text-[13px] font-extrabold leading-tight">{t.name}</span>
                  <span className="mt-2 block h-2 overflow-hidden rounded-full bg-[var(--bg2)]">
                    <span className="block h-full rounded-full" style={{ width: `${t.pct}%`, background: t.color }} />
                  </span>
                </button>
              ))}
            </div>
            <p key={track} className="animate-pop mt-3 text-sm font-semibold text-[var(--muted)]">
              <span className="font-extrabold text-[var(--ink)]">{TRACKS[track].name}:</span> {TRACKS[track].desc}
            </p>
          </div>
        </div>
        <Waves />
      </section>

      {/* marquee */}
      <Marquee />

      {/* why */}
      <section id="kenapa" className="relative mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
        <h2 className="font-display text-center text-[clamp(2rem,6vw,3.2rem)] font-extrabold leading-tight">
          Kenapa <span className="text-[var(--red)]">Mandaozi</span>?
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-center text-[var(--muted)]">
          Bukan sekadar kumpulan materi — Mandaozi menemanimu dari langkah pertama sampai jadi kebiasaan.
        </p>
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {WHY.map((w, i) => (
            <article key={w.title} className={`group relative overflow-hidden rounded-[26px] border-2 border-[var(--line)] bg-[var(--surface)] p-6 shadow-[0_14px_34px_var(--shadow)] transition hover:-translate-y-1.5 ${i % 2 ? "sm:rotate-1" : "sm:-rotate-1"}`}>
              <span className="hanzi pointer-events-none absolute -right-2 -top-4 text-7xl font-bold text-[var(--red)] opacity-10">{w.hanzi}</span>
              <span className="relative flex h-12 w-12 items-center justify-center rounded-2xl text-white" style={{ background: ["var(--red)", "var(--gold)", "var(--teal)", "var(--red-dark)"][i] }}>
                <w.icon size={23} />
              </span>
              <h3 className="font-display relative mt-4 text-xl font-bold leading-snug">{w.title}</h3>
              <p className="relative mt-2 text-sm leading-relaxed text-[var(--muted)]">{w.text}</p>
            </article>
          ))}
        </div>
      </section>

      {/* playground */}
      <section id="playground" className="relative bg-[var(--bg2)]">
        <Waves flip />
        <div className="relative mx-auto max-w-4xl px-4 py-14 sm:px-6 sm:py-20">
          <div className="text-center">
            <span className="hanzi inline-block -rotate-3 rounded-2xl bg-[var(--red)] px-4 py-1.5 text-lg font-bold text-white shadow-[0_10px_24px_var(--shadow)]">练一练</span>
            <h2 className="font-display mt-5 text-[clamp(2rem,6vw,3.2rem)] font-extrabold leading-tight">Playground</h2>
            <p className="mx-auto mt-3 max-w-xl text-[var(--muted)]">
              Demo interaktif untuk latihan menulis, membaca, dan mendengar Hanzi.
              Langsung coba — <strong className="text-[var(--ink)]">tanpa perlu daftar</strong>.
            </p>
          </div>
          <div className="mx-auto mt-9 flex max-w-lg rounded-full border-2 border-[var(--line)] bg-[var(--surface)] p-1.5" role="tablist" aria-label="Mode latihan">
            {modes.map((m) => (
              <button key={m.id} type="button" role="tab" aria-selected={mode === m.id} onClick={() => setMode(m.id)}
                className={`flex flex-1 items-center justify-center gap-1.5 rounded-full px-2 py-2.5 text-sm font-extrabold transition ${mode === m.id ? "bg-[var(--red)] text-white shadow-[0_8px_20px_var(--shadow)]" : "text-[var(--muted)] hover:text-[var(--ink)]"}`}>
                <m.icon size={16} />
                <span className="hidden min-[420px]:inline">{m.label}</span>
                <span className="hanzi min-[420px]:hidden">{m.hanzi}</span>
              </button>
            ))}
          </div>
          <div key={mode} className="animate-pop mt-9">
            {mode === "baca" && <Baca />}
            {mode === "dengar" && <Dengar />}
            {mode === "tulis" && <Tulis />}
          </div>
        </div>
        <Waves />
      </section>

      {/* kelas intensif: buat yang bingung belajar sendiri dan butuh pendamping */}
      <section id="kelas" className="relative px-4 py-14 sm:px-6 sm:py-20">
        <div className="relative mx-auto max-w-6xl overflow-hidden rounded-[32px] border-2 border-[var(--line)] px-5 py-10 shadow-[0_24px_50px_var(--shadow)] sm:px-10 sm:py-14"
          style={{ background: "linear-gradient(135deg, color-mix(in srgb, var(--red) 10%, var(--surface)), var(--surface) 55%, color-mix(in srgb, var(--gold) 14%, var(--surface)))" }}>
          <span className="hanzi pointer-events-none absolute -right-3 top-6 select-none text-[9rem] font-bold leading-none text-[var(--red)] opacity-[0.05]" aria-hidden="true">课堂</span>
          <div className="pointer-events-none absolute right-8 top-0 hidden sm:block"><Lantern small /></div>
          <Cloud className="animate-floaty pointer-events-none absolute bottom-6 right-[4%] hidden w-24 opacity-60 lg:block" />
          <div className="relative grid items-start gap-10 lg:grid-cols-2">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-[var(--red)]">Belajar lebih intensif</p>
              <h2 className="font-display mt-3 text-[clamp(2rem,6vw,3.2rem)] font-extrabold leading-[1.08]">
                Butuh arahan lebih terarah? Belajar lewat <span className="text-[var(--red)]">kursus</span>.
              </h2>
              <p className="mt-4 max-w-lg leading-relaxed text-[var(--muted)]">
                Kalau belajar sendiri terasa mentok — nggak tahu harus mulai dari mana, nada
                masih ketuker, atau hanzi gampang lupa — di kelas intensif kamu didampingi
                instructor langkah demi langkah, jadi belajarnya jelas dan terarah.
              </p>
              <div className="mt-7 flex w-full max-w-md flex-col gap-3 min-[560px]:max-w-none min-[560px]:flex-row min-[560px]:flex-wrap">
                <button type="button" onClick={goKursus} className="inline-flex items-center justify-center gap-2 rounded-full bg-[var(--red)] px-7 py-3.5 font-extrabold text-white shadow-[0_14px_30px_var(--shadow)] transition hover:-translate-y-0.5">
                  Lihat Kursus <ArrowRight size={18} />
                </button>
                <button type="button" onClick={goKursus} className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-[var(--line)] bg-[var(--surface)] px-7 py-3.5 font-extrabold transition hover:border-[var(--gold)]">
                  Daftar Kelas Intensif <ArrowRight size={18} />
                </button>
              </div>
              <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm font-bold">
                {["Didampingi instructor", "Mulai dari levelmu", "Boleh tanya-tanya dulu"].map((r) => (
                  <li key={r} className="flex items-center gap-1.5">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--teal)] text-white"><Check size={12} strokeWidth={3.5} /></span>
                    {r}
                  </li>
                ))}
              </ul>
            </div>

            <div className="grid gap-3">
              {[
                { icon: BookOpen, hanzi: "课程", title: "Kurikulum terstruktur", text: "Ikuti alur materi yang disusun bertahap, tanpa perlu menebak langkah berikutnya." },
                { icon: Users, hanzi: "老师", title: "Bimbingan instructor", text: "Dapatkan arahan dan umpan balik langsung agar lebih tahu mana yang perlu diperkuat." },
                { icon: Target, hanzi: "目标", title: "Progres lebih fokus", text: "Target yang jelas dan pendampingan instructor membantu belajar lebih konsisten dan terasa kemajuannya." },
              ].map((b, i) => (
                <article key={b.title} className={`relative flex gap-4 overflow-hidden rounded-[24px] border-2 border-[var(--line)] bg-[var(--surface)] p-5 shadow-[0_14px_34px_var(--shadow)] transition hover:-translate-y-1 ${i === 1 ? "sm:translate-x-4" : ""}`}>
                  <span className="hanzi pointer-events-none absolute -right-1 -top-3 select-none text-6xl font-bold text-[var(--red)] opacity-[0.07]" aria-hidden="true">{b.hanzi}</span>
                  <span className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--surface2)]" style={{ color: ["var(--red)", "var(--gold-ink)", "var(--teal)"][i] }}>
                    <b.icon size={23} />
                  </span>
                  <span className="min-w-0">
                    <h3 className="font-display text-lg font-extrabold leading-snug">{b.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-[var(--muted)]">{b.text}</p>
                  </span>
                </article>
              ))}
            </div>
          </div>

        </div>
      </section>

      {/* community + learn anywhere */}
      <section id="komunitas" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
        <div className="grid items-start gap-12 lg:grid-cols-2">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-[var(--surface2)] px-4 py-1.5 text-sm font-extrabold text-[var(--gold-ink)]">
              <Users size={15} /> Komunitas
            </span>
            <h2 className="font-display mt-4 text-[clamp(1.9rem,5.5vw,2.9rem)] font-extrabold leading-tight">
              Belajar bareng itu <span className="text-[var(--red)]">lebih seru</span>
            </h2>
            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              {COMMUNITY.map((c, i) => (
                <article key={c.title} className={`rounded-[24px] border-2 border-[var(--line)] bg-[var(--surface)] p-5 transition hover:-translate-y-1 ${i % 2 ? "sm:translate-y-3" : ""}`}>
                  <span className="hanzi flex h-11 w-11 items-center justify-center rounded-full text-lg font-bold text-white" style={{ background: ["var(--red)", "var(--teal)", "var(--gold)", "var(--red-dark)"][i] }}>{c.hanzi}</span>
                  <h3 className="font-display mt-3 text-lg font-bold leading-snug">{c.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--muted)]">{c.text}</p>
                </article>
              ))}
            </div>
            <a href="#faq" className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-full border-2 border-[var(--red)] px-6 py-3 font-extrabold text-[var(--red)] transition hover:bg-[var(--red)] hover:text-white sm:w-auto">
              Jelajahi komunitas <ArrowRight size={17} />
            </a>
          </div>

          <div className="relative">
            <Cloud className="animate-floaty absolute -top-4 right-2 w-24" />
            <div className="relative mx-auto w-full max-w-[320px] rotate-2 rounded-[42px] border-[6px] border-[var(--ink)] bg-[var(--surface)] p-4 shadow-[0_30px_60px_var(--shadow)]">
              <span className="mx-auto block h-1.5 w-16 rounded-full bg-[var(--line)]" />
              <p className="mt-4 text-sm font-bold text-[var(--muted)]"><span className="hanzi">你好</span>, siap belajar?</p>
              <p className="font-display text-2xl font-extrabold leading-tight">Target hari ini<br />tinggal sedikit lagi!</p>
              <div className="mt-4 flex items-center gap-3 rounded-2xl bg-[var(--surface2)] p-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--red)] text-white"><Flame size={20} /></span>
                <span className="flex-1">
                  <span className="block text-sm font-extrabold">7 day streak</span>
                  <span className="mt-1 block h-2 overflow-hidden rounded-full bg-[var(--bg2)]"><span className="block h-full w-[68%] rounded-full bg-[var(--red)]" /></span>
                </span>
                <span className="text-sm font-extrabold text-[var(--red)]">68%</span>
              </div>
              {[
                { icon: GraduationCap, hanzi: "汉字", label: "Hanzi Foundation", done: true },
                { icon: Headphones, hanzi: "拼音", label: "Pinyin & Tones", done: true },
                { icon: BookOpen, hanzi: "词汇", label: "Vocabulary Practice", done: false },
              ].map((r) => (
                <div key={r.label} className="mt-2.5 flex items-center gap-3 rounded-2xl border-2 border-[var(--line)] p-3">
                  <span className="hanzi text-base font-bold text-[var(--gold-ink)]">{r.hanzi}</span>
                  <span className="flex-1 text-sm font-extrabold">{r.label}</span>
                  {r.done
                    ? <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--teal)] text-white"><Check size={14} /></span>
                    : <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--gold)] text-[#3A2700]"><Play size={12} fill="currentColor" /></span>}
                </div>
              ))}
              <div className="mt-4 flex items-center justify-between rounded-2xl bg-[var(--red)] px-4 py-3 text-white">
                <span className="flex items-center gap-2 text-sm font-extrabold"><Trophy size={17} /> Pencapaian baru</span>
                <span className="hanzi font-bold">太棒了</span>
              </div>
            </div>
            <span className="animate-floaty absolute -left-1 top-24 hidden -rotate-6 items-center gap-1.5 rounded-full bg-[var(--surface)] px-3.5 py-2 text-xs font-extrabold shadow-[0_12px_28px_var(--shadow)] sm:flex">
              <Heart size={14} className="text-[var(--red)]" fill="currentColor" /> <span className="hanzi">朋友</span> péngyou
            </span>
            <span className="animate-floaty absolute -right-1 bottom-16 hidden rotate-3 items-center gap-1.5 rounded-full bg-[var(--surface)] px-3.5 py-2 text-xs font-extrabold shadow-[0_12px_28px_var(--shadow)] sm:flex" style={{ animationDelay: "1.2s" }}>
              <Map size={14} className="text-[var(--teal)]" /> Belajar di mana saja
            </span>
          </div>
        </div>

        <div className="mx-auto mt-16 max-w-3xl text-center">
          <h3 className="font-display text-[clamp(1.6rem,5vw,2.4rem)] font-extrabold">Learn Anywhere</h3>
          <p className="mt-3 leading-relaxed text-[var(--muted)]">
            Pengalaman mobile-first yang nyaman di layar kecil maupun desktop — satu tempat
            untuk belajar, berlatih, dan memantau progres, di mana pun kamu berada.
          </p>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="mx-auto max-w-3xl px-4 pb-16 sm:px-6 sm:pb-24">
        <h2 className="font-display text-center text-[clamp(2rem,6vw,3rem)] font-extrabold">
          Sering <span className="text-[var(--red)]">ditanyakan</span>
        </h2>
        <div className="mt-10 grid gap-3">
          {FAQ.map((f, i) => {
            const open = openFaq === i;
            return (
              <div key={f.q} className={`overflow-hidden rounded-2xl border-2 bg-[var(--surface)] shadow-[0_8px_20px_var(--shadow)] transition ${open ? "border-[var(--gold)]" : "border-[var(--line)]"}`}>
                <button type="button" onClick={() => setOpenFaq(open ? null : i)} aria-expanded={open}
                  className="flex w-full items-center gap-3 px-5 py-4 text-left text-[15px] font-extrabold sm:px-6">
                  <span className="flex-1">{f.q}</span>
                  <ChevronDown size={19} className={`shrink-0 text-[var(--muted)] transition-transform ${open ? "rotate-180 text-[var(--red)]" : ""}`} />
                </button>
                {open && <p className="animate-pop px-5 pb-5 leading-relaxed text-[var(--muted)] sm:px-6">{f.a}</p>}
              </div>
            );
          })}
        </div>
      </section>

      {/* CTA banner */}
      <section className="mx-auto max-w-6xl px-4 pb-24 sm:px-6">
        <div className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-[var(--red)] to-[var(--red-dark)] px-6 py-12 text-white shadow-[0_28px_60px_var(--shadow)] sm:px-12 sm:py-16">
          <span className="hanzi pointer-events-none absolute -right-4 -top-8 select-none text-[10rem] font-bold leading-none opacity-15" aria-hidden="true">开始</span>
          <span className="hanzi pointer-events-none absolute -left-2 bottom-0 select-none text-[7rem] font-bold leading-none opacity-10" aria-hidden="true">加油</span>
          <div className="pointer-events-none absolute right-10 top-0 hidden sm:block"><Lantern small /></div>
          <div className="relative max-w-2xl">
            <h2 className="font-display text-[clamp(1.9rem,6vw,3rem)] font-extrabold leading-tight">
              Siap bikin Mandarin jadi bagian harimu?
            </h2>
            <p className="mt-4 leading-relaxed text-white/90">
              Mulai dari web sekarang, lalu lanjutkan perjalananmu di aplikasi saat sudah tersedia.
              Satu langkah kecil hari ini bisa jadi awal skill baru.
            </p>
            <div className="mt-7 flex w-full max-w-md flex-col gap-3 min-[560px]:w-auto min-[560px]:max-w-none min-[560px]:flex-row min-[560px]:flex-wrap">
              <a href="#newsletter" className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-6 py-3.5 font-extrabold text-[var(--red-dark)] shadow-[0_12px_28px_rgba(0,0,0,.2)] transition hover:-translate-y-0.5">
                Daftar Gratis <ArrowRight size={17} />
              </a>
              <a href="#playground" className="inline-flex items-center justify-center rounded-full border-2 border-white/50 px-6 py-3.5 font-extrabold transition hover:bg-white/10">
                Sudah punya akun
              </a>
            </div>
            <div className="mt-6">
              <StoreButtons center={false} />
            </div>
          </div>
        </div>
      </section>

      {/* newsletter */}
      <section id="newsletter" className="mx-auto max-w-2xl px-4 pb-16 pt-4 sm:px-6">
        <Newsletter />
      </section>

      <Footer onKursus={goKursus} />
      <ChatBubble />
        </>
      )}
    </div>
  );
}
