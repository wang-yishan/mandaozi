export type Word = {
  hanzi: string;
  pinyin: string;
  arti: string;
  contoh: string;
  contohArti: string;
};

export const WORDS: Word[] = [
  {
    hanzi: "你好",
    pinyin: "nǐ hǎo",
    arti: "Halo",
    contoh: "你好，我是小明。",
    contohArti: "Halo, saya Xiaoming.",
  },
  {
    hanzi: "谢谢",
    pinyin: "xièxie",
    arti: "Terima kasih",
    contoh: "谢谢你的帮助。",
    contohArti: "Terima kasih atas bantuanmu.",
  },
  {
    hanzi: "学习",
    pinyin: "xuéxí",
    arti: "Belajar",
    contoh: "我喜欢学习中文。",
    contohArti: "Saya suka belajar bahasa Mandarin.",
  },
  {
    hanzi: "朋友",
    pinyin: "péngyou",
    arti: "Teman",
    contoh: "他是我的朋友。",
    contohArti: "Dia adalah teman saya.",
  },
  {
    hanzi: "老师",
    pinyin: "lǎoshī",
    arti: "Guru",
    contoh: "老师好！",
    contohArti: "Halo, Guru!",
  },
  {
    hanzi: "水",
    pinyin: "shuǐ",
    arti: "Air",
    contoh: "我想喝水。",
    contohArti: "Saya ingin minum air.",
  },
  {
    hanzi: "爱",
    pinyin: "ài",
    arti: "Cinta / sayang",
    contoh: "我爱你。",
    contohArti: "Aku sayang kamu.",
  },
  {
    hanzi: "中国",
    pinyin: "Zhōngguó",
    arti: "Tiongkok",
    contoh: "我想去中国。",
    contohArti: "Saya ingin pergi ke Tiongkok.",
  },
];

export type Track = {
  name: string;
  hanzi: string;
  desc: string;
  pct: number;
  color: string;
};

export const TRACKS: Track[] = [
  {
    name: "Hanzi Foundation",
    hanzi: "汉字",
    desc: "Kenali komponen dan pola goresan, bukan sekadar menghafal bentuk.",
    pct: 72,
    color: "var(--red)",
  },
  {
    name: "Pinyin & Tones",
    hanzi: "拼音",
    desc: "Latih empat nada sampai telinga dan lidahmu kompak.",
    pct: 58,
    color: "var(--gold)",
  },
  {
    name: "Vocabulary Practice",
    hanzi: "词汇",
    desc: "Kosakata yang muncul lagi di waktu yang tepat, sebelum sempat lupa.",
    pct: 84,
    color: "var(--teal)",
  },
];

export const WHY = [
  {
    hanzi: "始",
    title: "Tahu harus mulai dari mana",
    text: "Jalur belajar tersusun dari fondasi. Kamu tidak perlu menebak materi apa yang harus dipelajari hari ini.",
  },
  {
    hanzi: "懂",
    title: "Materi lebih mudah dipahami",
    text: "Hanzi, pinyin, dan nada dijelaskan bertahap dengan contoh yang dekat dengan keseharian.",
  },
  {
    hanzi: "恒",
    title: "Membangun kebiasaan konsisten",
    text: "Target harian kecil, streak, dan pengingat progres membuat belajar terasa ringan untuk diulang.",
  },
  {
    hanzi: "的",
    title: "Setiap latihan punya tujuan",
    text: "Tidak asal mengerjakan soal — tiap sesi melatih keterampilan tertentu dan hasilnya terlihat.",
  },
] as const;

export const COMMUNITY = [
  {
    hanzi: "论",
    title: "Diskusi pembelajaran",
    text: "Tanya nada yang membingungkan, bahas kalimat yang baru kamu temui.",
  },
  {
    hanzi: "漫",
    title: "Bahas donghua",
    text: "Ngobrol soal donghua favorit sambil menangkap kosakata barunya.",
  },
  {
    hanzi: "友",
    title: "Cari teman satu minat",
    text: "Temukan partner latihan yang ritme belajarnya mirip denganmu.",
  },
  {
    hanzi: "庆",
    title: "Rayakan pencapaian kecil",
    text: "Streak seminggu atau hanzi pertama yang lancar ditulis — semua layak dirayakan.",
  },
] as const;

export const FAQ = [
  {
    q: "Apakah bisa mulai belajar lewat web secara gratis?",
    a: "Bisa. Kamu dapat mulai belajar lewat web tanpa biaya, termasuk mencoba Playground untuk latihan menulis, membaca, dan mendengar Hanzi tanpa perlu mendaftar.",
  },
  {
    q: "Apakah saya perlu menginstal aplikasi?",
    a: "Tidak perlu. Pengalaman web Mandaozi dirancang mobile-first sehingga nyaman dibuka dari layar kecil maupun desktop. Aplikasi mobile untuk iOS dan Android sedang disiapkan dan akan segera hadir — sementara itu, mulai dari web saja.",
  },
  {
    q: "Bagaimana cara bergabung ke kelas online via Zoom?",
    a: "Kelas live Mandaozi diadakan lewat Zoom. Setelah kamu ikut intensive class, link kelasnya akan dibagikan ke akunmu — cukup ketuk link-nya dari HP atau laptop, tanpa perlu instal apa pun selain aplikasi Zoom.",
  },
  {
    q: "Saya benar-benar pemula. Mulai dari mana?",
    a: "Mulai dari Hanzi Foundation dan Pinyin & Tones. Jalurnya tersusun bertahap, jadi kamu selalu tahu langkah berikutnya dan bisa melihat progresmu dengan jelas.",
  },
  {
    q: "Apa itu Playground?",
    a: "Playground adalah demo interaktif yang bisa langsung dicoba di halaman ini — latihan membaca kartu Hanzi, mendengar dan menebak arti, serta menulis goresan. Tanpa daftar, tanpa instal.",
  },
  {
    q: "Saya belum tahu level saya. Harus pilih yang mana?",
    a: "Pilih saja yang paling mirip kondisimu sekarang di halaman kursus, atau pilih opsi belum tahu — instructor akan membantumu menyesuaikan dari sana. Tidak ada pilihan yang salah.",
  },
] as const;

export const BENEFITS = [
  {
    hanzi: "课程",
    title: "Kurikulum terstruktur",
    text: "Ikuti alur materi yang disusun bertahap, tanpa perlu menebak langkah berikutnya.",
  },
  {
    hanzi: "老师",
    title: "Bimbingan instructor",
    text: "Dapatkan arahan dan umpan balik langsung agar lebih tahu mana yang perlu diperkuat.",
  },
  {
    hanzi: "目标",
    title: "Progres lebih fokus",
    text: "Target yang jelas dan pendampingan instructor membantu belajar lebih konsisten dan terasa kemajuannya.",
  },
] as const;

export const MARQUEE_ITEMS = [
  "欢迎来到MANDAOZI",
  "WELCOME TO MANDAOZI",
  "BELAJAR MANDARIN",
  "加油 JIĀYÓU",
  "HSK 1-2",
  "DAFTAR GRATIS",
  "听说读写",
  "Ayo Belajar Mandarin",
];

export const PETALS = [
  { left: "16%", top: "10%", delay: "0s", size: 13 },
  { left: "30%", top: "22%", delay: "1.6s", size: 10 },
  { left: "58%", top: "8%", delay: "0.8s", size: 12 },
  { left: "70%", top: "26%", delay: "2.4s", size: 9 },
  { left: "44%", top: "34%", delay: "3.1s", size: 10 },
] as const;
