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

export const COURSE_LEVEL_LABELS_EN: Record<CourseLevel, string> = {
  beginner: "Beginner",
  intermediate: "Intermediate",
  advanced: "Advanced",
};

export const COURSE_TYPE_LABELS: Record<CourseType, string> = {
  regular: "Reguler",
  intensive: "Intensif",
  private: "Privat",
};

export const COURSE_TYPE_LABELS_EN: Record<CourseType, string> = {
  regular: "Regular",
  intensive: "Intensive",
  private: "Private",
};

export const LEARNING_METHOD_LABELS: Record<LearningMethod, string> = {
  live_online: "Live Online",
  self_paced: "Belajar Mandiri",
};

export const LEARNING_METHOD_LABELS_EN: Record<LearningMethod, string> = {
  live_online: "Live Online",
  self_paced: "Self-paced",
};

export const COURSE_TOPIC_LABELS: Record<CourseTopic, string> = {
  hsk: "HSK",
  percakapan: "Percakapan",
  bisnis: "Bisnis",
  anak: "Anak",
  pinyin: "Pinyin",
  ujian: "Ujian",
};

export const COURSE_TOPIC_LABELS_EN: Record<CourseTopic, string> = {
  hsk: "HSK",
  percakapan: "Conversation",
  bisnis: "Business",
  anak: "Kids",
  pinyin: "Pinyin",
  ujian: "Exam",
};

export const PRICE_BAND_LABELS: Record<PriceBand, string> = {
  all: "Semua harga",
  under_500: "Di bawah Rp500.000",
  "500_1000": "Rp500.000 - Rp1.000.000",
  "1000_1500": "Rp1.000.000 - Rp1.500.000",
  over_1500: "Di atas Rp1.500.000",
};

export const CATALOG_SORT_LABELS: Record<CatalogSort, string> = {
  recommended: "Rekomendasi",
  price_asc: "Harga terendah",
  price_desc: "Harga tertinggi",
  name_asc: "Nama A-Z",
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

export const SUPPORT_URL = "/kelas-mandarin#daftar";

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
    coverHanzi: "你好",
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
    coverHanzi: "说话",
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
    coverHanzi: "学习",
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
    duration: { value: 1, unit: "bulan" },
    priceIdr: 900_000,
    topics: ["hsk", "ujian"],
    coverHanzi: "冲刺",
    coverTone: "amber",
  },
  {
    id: "intermediate-hsk-3",
    name: "Mandarin Intermediate HSK 3",
    description:
      "Bangun kelancaran percakapan dan pemahaman teks menengah.",
    level: "intermediate",
    hskLevels: [3],
    type: "regular",
    learningMethod: "live_online",
    duration: { value: 4, unit: "bulan" },
    priceIdr: 1_200_000,
    topics: ["hsk", "percakapan"],
    coverHanzi: "进步",
    coverTone: "blue",
    enrollmentClassId: "class-seed-1",
  },
  {
    id: "bisnis-mandarin",
    name: "Bisnis Mandarin",
    description:
      "Percakapan profesional untuk rapat, email, dan presentasi.",
    level: "intermediate",
    hskLevels: [3, 4],
    type: "regular",
    learningMethod: "live_online",
    duration: { value: 3, unit: "bulan" },
    priceIdr: 1_450_000,
    topics: ["bisnis", "percakapan"],
    coverHanzi: "商务",
    coverTone: "violet",
  },
  {
    id: "private-coaching",
    name: "Private Coaching",
    description:
      "Sesi privat fleksibel sesuai target: HSK, kerja, atau percakapan.",
    level: "intermediate",
    hskLevels: [2, 3, 4],
    type: "private",
    learningMethod: "live_online",
    duration: { value: 8, unit: "sesi" },
    priceIdr: 1_600_000,
    topics: ["hsk", "bisnis", "percakapan", "ujian"],
    coverHanzi: "一对一",
    coverTone: "amber",
  },
  {
    id: "hsk-4-exam-prep",
    name: "Persiapan Ujian HSK 4",
    description:
      "Strategi soal, latihan listening, dan reading untuk lulus HSK 4.",
    level: "advanced",
    hskLevels: [4],
    type: "intensive",
    learningMethod: "self_paced",
    duration: { value: 6, unit: "minggu" },
    priceIdr: 990_000,
    topics: ["hsk", "ujian"],
    coverHanzi: "考试",
    coverTone: "teal",
  },
  {
    id: "mandarin-anak",
    name: "Mandarin untuk Anak",
    description:
      "Belajar lewat lagu dan permainan. Seru dan mudah diikuti.",
    level: "beginner",
    hskLevels: [1],
    type: "regular",
    learningMethod: "live_online",
    duration: { value: 2, unit: "bulan" },
    priceIdr: 450_000,
    topics: ["anak", "percakapan"],
    coverHanzi: "快乐",
    coverTone: "rose",
  },
  {
    id: "pinyin-mastery",
    name: "Pinyin & Nada Mastery",
    description:
      "Kuasai pelafalan dan nada dengan latihan audio terarah.",
    level: "beginner",
    hskLevels: [1],
    type: "intensive",
    learningMethod: "self_paced",
    duration: { value: 4, unit: "minggu" },
    priceIdr: 350_000,
    topics: ["pinyin"],
    coverHanzi: "拼音",
    coverTone: "violet",
  },
];
