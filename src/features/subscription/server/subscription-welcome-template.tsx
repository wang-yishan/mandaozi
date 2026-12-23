export type SubscriptionWelcomeTemplateProps = {
  email: string;
  appName?: string;
  siteUrl?: string;
};

export function SubscriptionWelcomeTemplate({
  email,
  appName = "Mandaozi",
  siteUrl = "https://mandaozi.com",
}: SubscriptionWelcomeTemplateProps) {
  return (
    <div
      style={{
        fontFamily: "Arial, sans-serif",
        lineHeight: "1.6",
        color: "#111827",
        padding: "24px",
        maxWidth: "560px",
      }}
    >
      <h1 style={{ fontSize: "22px", margin: "0 0 16px" }}>
        Terima kasih sudah subscribe! 🎉
      </h1>
      <p style={{ margin: "0 0 12px" }}>
        Halo, <strong>{email}</strong>.
      </p>
      <p style={{ margin: "0 0 12px" }}>
        Kamu resmi masuk ke daftar update {appName}. Kami akan kirim info
        terbaru soal materi belajar Mandarin, fitur baru, dan promo kelas.
      </p>
      <p style={{ margin: "0 0 20px" }}>
        Sambil menunggu, kamu bisa mulai belajar di sini:
      </p>
      <p style={{ margin: "0 0 24px" }}>
        <a
          href={siteUrl}
          style={{
            display: "inline-block",
            backgroundColor: "#111827",
            color: "#ffffff",
            padding: "10px 16px",
            borderRadius: "8px",
            textDecoration: "none",
            fontWeight: 600,
          }}
        >
          Buka {appName}
        </a>
      </p>
      <p style={{ margin: "0", color: "#6b7280", fontSize: "14px" }}>
        Jika kamu merasa tidak mendaftar, abaikan email ini.
      </p>
    </div>
  );
}
