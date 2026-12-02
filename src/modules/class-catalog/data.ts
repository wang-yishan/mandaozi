import type {
  CatalogCourse,
  CatalogSort,
  CourseLevel,
  CourseTopic,
  CourseType,
  LearningMethod,
  PriceBand,
} from "./types";

export const COURSE_LEVEL_LABELS: Record<CourseLevel, string> = {
  beginner: "Pemula",
  intermediate: "Menengah",
  advanced: "Lanjutan",
};

export const COURSE_TYPE_LABELS: Record<CourseType, string> = {
  regular: "Reguler",
  intensive: "Intensif",
  private: "Privat",
};

export const LEARNING_METHOD_LABELS: Record<LearningMethod, string> = {
  live_online: "Live Online",
  self_paced: "Belajar Mandiri",
};

export const COURSE_TOPIC_LABELS: Record<CourseTopic, string> = {
  hsk: "HSK",
  percakapan: "Percakapan",
  bisnis: "Bisnis",
  anak: "Anak",
  pinyin: "Pinyin",
  ujian: "Ujian",
};

export const PRICE_BAND_LABELS: Record<PriceBand, string> = {
  all: "Semua harga",
  under_500: "Di bawah Rp500.000",
  "500_1000": "Rp500.000 – Rp1.000.000",
  "1000_1500": "Rp1.000.000 – Rp1.500.000",
  over_1500: "Di atas Rp1.500.000",
};

export const CATALOG_SORT_LABELS: Record<CatalogSort, string> = {
  recommended: "Rekomendasi",
  price_asc: "Harga terendah",
  price_desc: "Harga tertinggi",
  name_asc: "Nama A–Z",
};

export const QUICK_TOPICS = [
  { value: null, label: "Semua" },
  { value: "hsk", label: "HSK" },
  { value: "percakapan", label: "Percakapan" },
  { value: "bisnis", label: "Bisnis" },
  { value: "pinyin", label: "Pinyin" },
  { value: "anak", label: "Anak" },
] as const satisfies ReadonlyArray<{
  value: CourseTopic | null;
  label: string;
}>;

export const SUPPORT_URL = "/kelas-intensive#daftar";

export const DEMO_COURSES: readonly CatalogCourse[] = [
  {
    id: "foundations-hsk-1",
    name: "Mandarin Foundations HSK 1",
    description:
      "Mulai dari pinyin, nada, dan percakapan sehari-hari. Cocok untuk pemula.",
    level: "beginner",
    hskLevels: [1],
    type: "regular",
    learningMethod: "live_online",
    duration: { value: 3, unit: "bulan" },
    priceIdr: 650_000,
    topics: ["hsk", "percakapan", "pinyin"],
    coverHanzi: "你",
    coverTone: "blue",
    recommendationRank: 1,
  },
  {
    id: "percakapan-harian",
    name: "Percakapan Sehari-hari",
    description:
      "Latihan mengucapkan kalimat sederhana untuk kebutuhan harian.",
    level: "beginner",
    hskLevels: [1, 2],
    type: "regular",
    learningMethod: "live_online",
    duration: { value: 2, unit: "bulan" },
    priceIdr: 550_000,
    topics: ["percakapan", "hsk"],
    coverHanzi: "说",
    coverTone: "teal",
  },
  {
    id: "elementary-a2",
    name: "Mandarin Elementary A2",
    description:
      "Kelas lanjutan dasar untuk memperkuat kosakata dan pola kalimat.",
    level: "beginner",
    hskLevels: [2],
    type: "regular",
    learningMethod: "live_online",
    duration: { value: 3, unit: "bulan" },
    priceIdr: 750_000,
    topics: ["hsk", "percakapan"],
    coverHanzi: "学",
    coverTone: "indigo",
    enrollmentClassId: "class-seed-2",
  },
  {
    id: "hsk-2-sprint",
    name: "HSK 2 Sprint",
    description:
      "Program intensif singkat untuk mempersiapkan HSK 2 dengan cepat.",
    level: "beginner",
    hskLevels: [2],
    type: "intensive",
    learningMethod: "live_online",
    duration: { value: 6, unit: "minggu" },
    priceIdr: 900_000,
    topics: ["hsk", "ujian"],
    coverHanzi: "考",
    coverTone: "amber",
    recommendationRank: 2,
  },
  {
    id: "intermediate-hsk-3",
    name: "Mandarin Intermediate HSK 3",
    description:
      "Bacaan, menulis, dan percakapan pada topik sehari-hari untuk HSK 3.",
    level: "intermediate",
    hskLevels: [3],
    type: "regular",
    learningMethod: "live_online",
    duration: { value: 4, unit: "bulan" },
    priceIdr: 1_150_000,
    topics: ["hsk"],
    coverHanzi: "读",
    coverTone: "blue",
  },
  {
    id: "business-mandarin",
    name: "Business Mandarin Essentials",
    description:
      "Mandarin untuk rapat, email, presentasi, dan komunikasi bisnis.",
    level: "intermediate",
    hskLevels: [3, 4],
    type: "private",
    learningMethod: "live_online",
    duration: { value: 8, unit: "sesi" },
    priceIdr: 2_400_000,
    topics: ["bisnis", "hsk"],
    coverHanzi: "商",
    coverTone: "violet",
  },
  {
    id: "hsk-4-exam-prep",
    name: "HSK 4 Exam Prep",
    description: "Fokus persiapan ujian HSK 4 dengan latihan soal dan ulasan.",
    level: "intermediate",
    hskLevels: [4],
    type: "intensive",
    learningMethod: "live_online",
    duration: { value: 8, unit: "minggu" },
    priceIdr: 1_350_000,
    topics: ["hsk", "ujian"],
    coverHanzi: "考",
    coverTone: "amber",
    recommendationRank: 3,
  },
  {
    id: "self-paced-pinyin-tones",
    name: "Pinyin & Tones Self-Paced",
    description: "Belajar pinyin dan nada Mandarin secara mandiri dan santai.",
    level: "beginner",
    hskLevels: [1],
    type: "regular",
    learningMethod: "self_paced",
    duration: { value: 1, unit: "bulan" },
    priceIdr: 299_000,
    topics: ["pinyin", "hsk"],
    coverHanzi: "音",
    coverTone: "teal",
  },
  {
    id: "private-coaching",
    name: "Private 1-on-1 Coaching",
    description: "Sesi privat disesuaikan dengan tujuan, ritme, dan jadwalmu.",
    level: "advanced",
    hskLevels: [5, 6],
    type: "private",
    learningMethod: "live_online",
    duration: { value: 10, unit: "sesi" },
    priceIdr: 3_500_000,
    topics: ["bisnis", "ujian"],
    coverHanzi: "一",
    coverTone: "rose",
    recommendationRank: 4,
  },
  {
    id: "advanced-conversation",
    name: "Advanced Conversation Club",
    description:
      "Percakapan lanjutan, diskusi, dan penyempurnaan ekspresi Mandarin.",
    level: "advanced",
    hskLevels: [5],
    type: "regular",
    learningMethod: "live_online",
    duration: { value: 3, unit: "bulan" },
    priceIdr: 1_250_000,
    topics: ["percakapan"],
    coverHanzi: "聊",
    coverTone: "violet",
  },
  {
    id: "mandarin-kids",
    name: "Mandarin for Kids",
    description: "Kelas ramah anak dengan cara bermain dan materi sederhana.",
    level: "beginner",
    hskLevels: [1],
    type: "regular",
    learningMethod: "live_online",
    duration: { value: 3, unit: "bulan" },
    priceIdr: 700_000,
    topics: ["anak", "percakapan"],
    coverHanzi: "童",
    coverTone: "teal",
  },
];
