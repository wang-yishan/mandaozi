export type OtpEmailTemplateProps = {
  otpCode: string;
  recipientName?: string;
  appName?: string;
  expiresInMinutes?: number;
};

export function OtpEmailTemplate({
  otpCode,
  recipientName,
  appName = "Mandaozi",
  expiresInMinutes = 5,
}: OtpEmailTemplateProps) {
  const greeting = recipientName?.trim()
    ? `Halo, ${recipientName.trim()}!`
    : "Halo!";

  return (
    <div
      style={{
        fontFamily: "Arial, sans-serif",
        lineHeight: "1.6",
        color: "#111827",
        padding: "24px",
      }}
    >
      <h1 style={{ fontSize: "20px", margin: "0 0 16px" }}>{greeting}</h1>
      <p style={{ margin: "0 0 12px" }}>
        Gunakan kode OTP berikut untuk melanjutkan verifikasi akun {appName}:
      </p>
      <p
        style={{
          fontSize: "32px",
          fontWeight: 700,
          letterSpacing: "6px",
          margin: "20px 0",
          color: "#111827",
        }}
      >
        {otpCode}
      </p>
      <p style={{ margin: "0 0 12px" }}>
        Kode ini berlaku selama {expiresInMinutes} menit. Jangan bagikan kode
        ini kepada siapa pun.
      </p>
      <p style={{ margin: "0", color: "#6b7280", fontSize: "14px" }}>
        Jika Anda tidak meminta kode ini, abaikan email ini.
      </p>
    </div>
  );
}
