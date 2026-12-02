import Link from "next/link";

const TRUST_POINTS = ["Kelas kecil", "Live online", "Pendampingan instructor"];

export function CoursesHero() {
  return (
    <section className="courses-hero">
      <div className="courses-hero-copy">
        <span className="courses-eyebrow">Katalog Kelas Mandarin</span>
        <h1>
          Temukan kelas Mandarin yang <span>tepat untukmu.</span>
        </h1>
        <p>
          Dari HSK 1 sampai percakapan lanjutan — pilih level, metode, dan harga
          yang sesuai tujuanmu.
        </p>
        <div className="courses-hero-actions">
          <Link href="#katalog" className="courses-button-primary">
            Jelajahi Kelas
          </Link>
          <Link
            href="/kelas-intensive"
            prefetch={false}
            className="courses-button-secondary"
          >
            Lihat Program Intensive
          </Link>
        </div>
        <ul className="courses-trust" aria-label="Keunggulan">
          {TRUST_POINTS.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
      </div>

      <div className="courses-hero-art" aria-hidden="true">
        <div className="hero-art-card hero-art-main">
          <span className="hero-art-label">Mandarin Foundations</span>
          <span className="hero-art-meta">HSK 1 · Pemula</span>
          <span className="hero-art-hanzi" lang="zh">
            你好
          </span>
          <span className="hero-art-pinyin">nǐ hǎo · hello</span>
          <div className="hero-art-progress">
            <span />
          </div>
        </div>
        <div className="hero-art-card hero-art-secondary">
          <span>Live Online</span>
          <strong>Kelas kecil</strong>
        </div>
        <div className="hero-art-pill">Sertifikat</div>
      </div>
    </section>
  );
}
