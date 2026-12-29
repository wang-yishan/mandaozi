"use client";

import { Download } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { BrandLogo } from "@/components/shared/brand-logo";
import { getMandaoziMarkDataUrl } from "@/components/shared/mandaozi-mark";
import { formatDateTime } from "@/i18n/formatters";
import { useLocale } from "@/i18n/hooks";
import type { AppLocale } from "@/i18n/routing";
import { renderQrToCanvas } from "../lib/qrcode";
import { makeRegistrationCode } from "../lib/registration-code";
import type { IntensiveRegistrationSuccess } from "./IntensiveRegistrationForm";

type Props = {
  data: IntensiveRegistrationSuccess;
};

function formatDate(iso: string, locale: AppLocale) {
  return formatDateTime(iso, locale, { dateStyle: "long", timeStyle: "short" });
}

function drawRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function cssVar(name: string, fallback: string): string {
  if (typeof document === "undefined") return fallback;
  const v = getComputedStyle(document.documentElement)
    .getPropertyValue(name)
    .trim();
  return v || fallback;
}

async function drawRegistrationCard(
  data: IntensiveRegistrationSuccess,
  code: string,
  detailUrl: string,
  locale: AppLocale,
): Promise<HTMLCanvasElement> {
  const W = 1080;
  const H = 1040;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  const primary = cssVar("--primary", "#5b5ce2");
  const primaryStrong = cssVar("--primary-strong", "#4546c7");
  const accent = cssVar("--accent", "#7c3aed");
  const bgBase = cssVar("--bg", "#f7f8fc");
  const surface = cssVar("--surface", "#ffffff");
  const surface2 = cssVar("--surface2", "#fafbff");
  const ink = cssVar("--ink", "#111827");
  const muted = cssVar("--muted", "#6b7280");
  const line = cssVar("--line", "#e5e7eb");
  const primarySoft = cssVar("--primary-soft", "#eef2ff");
  const onPrimary = cssVar("--primary-foreground", "#ffffff");

  // background
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, bgBase);
  bg.addColorStop(1, primarySoft);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // decorative circles
  ctx.globalAlpha = 0.08;
  ctx.fillStyle = primary;
  ctx.beginPath();
  ctx.arc(W - 80, 80, 220, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.arc(120, H - 60, 180, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  // outer card
  const pad = 56;
  const cardX = pad;
  const cardY = pad;
  const cardW = W - pad * 2;
  const cardH = H - pad * 2;
  const r = 28;
  ctx.save();
  drawRoundRect(ctx, cardX, cardY, cardW, cardH, r);
  ctx.fillStyle = surface;
  ctx.shadowColor = "rgba(15, 23, 42, 0.10)";
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 8;
  ctx.fill();
  ctx.restore();

  // border
  ctx.save();
  drawRoundRect(ctx, cardX, cardY, cardW, cardH, r);
  ctx.strokeStyle = line;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  // header accent
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cardX + r, cardY);
  ctx.arcTo(cardX + cardW, cardY, cardX + cardW, cardY + 120, r);
  ctx.lineTo(cardX + cardW, cardY + 120);
  ctx.lineTo(cardX, cardY + 120);
  ctx.lineTo(cardX, cardY + r);
  ctx.arcTo(cardX, cardY, cardX + cardW, cardY, r);
  ctx.closePath();
  const headerGrad = ctx.createLinearGradient(
    cardX,
    cardY,
    cardX + cardW,
    cardY + 120,
  );
  headerGrad.addColorStop(0, primary);
  headerGrad.addColorStop(1, primaryStrong);
  ctx.fillStyle = headerGrad;
  ctx.fill();
  ctx.restore();

  // brand (light mark on purple header; fallback to text if image fails)
  const logo = await loadImage(getMandaoziMarkDataUrl("light", 256));
  if (logo) {
    ctx.drawImage(logo, cardX + 36, cardY + 28, 44, 44);
    ctx.fillStyle = onPrimary;
    ctx.font = "bold 28px Arial, Helvetica, sans-serif";
    ctx.fillText("Mandaozi", cardX + 90, cardY + 58);
  } else {
    ctx.fillStyle = onPrimary;
    ctx.font = "bold 28px Arial, Helvetica, sans-serif";
    ctx.fillText("Mandaozi", cardX + 36, cardY + 52);
  }
  ctx.font = "16px Arial, Helvetica, sans-serif";
  ctx.globalAlpha = 0.85;
  ctx.fillStyle = onPrimary;
  ctx.fillText("Kelas Mandarin", cardX + 36, cardY + 92);
  ctx.globalAlpha = 1;

  // badge
  const badge = "KARTU PENDAFTARAN";
  ctx.font = "bold 16px Arial, Helvetica, sans-serif";
  const badgeW = ctx.measureText(badge).width + 32;
  const badgeX = cardX + cardW - badgeW - 36;
  const badgeY = cardY + 40;
  ctx.globalAlpha = 0.18;
  ctx.fillStyle = onPrimary;
  drawRoundRect(ctx, badgeX, badgeY, badgeW, 40, 20);
  ctx.fill();
  ctx.globalAlpha = 0.35;
  ctx.strokeStyle = onPrimary;
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.fillStyle = onPrimary;
  ctx.fillText(badge, badgeX + 16, badgeY + 26);

  // content rows (no ID, no crucial data)
  const left = cardX + 44;
  const y = cardY + 170;
  const labelX = left;
  const valueX = left + 280;
  const rowH = 62;

  const rows: Array<[string, string]> = [
    ["Nama", data.fullName],
    ["Kelas Diminati", data.interestedClass],
    ["Batch", `Batch ${data.batchNumber}`],
    ["Tanggal Daftar", formatDate(data.registeredAt, locale)],
    ["Kode Pendaftaran", code],
  ];

  rows.forEach(([label, value], i) => {
    const rowY = y + i * rowH;
    if (i > 0) {
      ctx.strokeStyle = line;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(left, rowY - 18);
      ctx.lineTo(cardX + cardW - 44, rowY - 18);
      ctx.stroke();
    }
    ctx.font = "16px Arial, Helvetica, sans-serif";
    ctx.fillStyle = muted;
    ctx.fillText(label, labelX, rowY + 8);
    ctx.font = "bold 22px Arial, Helvetica, sans-serif";
    ctx.fillStyle = ink;
    ctx.fillText(String(value), valueX, rowY + 8);
  });

  // QR code (below data)
  const qrSize = 240;
  const qrTop = y + rows.length * rowH + 28;
  const qrX = cardX + (cardW - qrSize) / 2;
  const qrCanvas = document.createElement("canvas");
  renderQrToCanvas(qrCanvas, detailUrl, {
    size: qrSize,
    margin: 2,
    dark: ink,
    light: surface,
  });

  // divider above QR
  ctx.strokeStyle = line;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(left, qrTop - 18);
  ctx.lineTo(cardX + cardW - 44, qrTop - 18);
  ctx.stroke();

  // QR frame
  ctx.fillStyle = surface2;
  drawRoundRect(ctx, qrX - 18, qrTop - 10, qrSize + 36, qrSize + 78, 18);
  ctx.fill();
  ctx.strokeStyle = line;
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.drawImage(qrCanvas, qrX, qrTop + 8, qrSize, qrSize);

  ctx.font = "14px Arial, Helvetica, sans-serif";
  ctx.fillStyle = muted;
  ctx.textAlign = "center";
  ctx.fillText(
    "Scan QR untuk lihat detail pendaftaran",
    cardX + cardW / 2,
    qrTop + qrSize + 36,
  );
  ctx.font = "bold 15px Arial, Helvetica, sans-serif";
  ctx.fillStyle = ink;
  ctx.fillText(code, cardX + cardW / 2, qrTop + qrSize + 58);
  ctx.textAlign = "start";

  // footer note
  ctx.font = "14px Arial, Helvetica, sans-serif";
  ctx.fillStyle = muted;
  ctx.fillText(
    "Simpan kartu ini sebagai bukti pendaftaran. Info jadwal akan dikirim via WhatsApp.",
    left,
    cardY + cardH - 28,
  );

  return canvas;
}

export function IntensiveRegistrationCard({ data }: Props) {
  const locale = useLocale() as AppLocale;
  const [downloading, setDownloading] = useState(false);
  const qrRef = useRef<HTMLCanvasElement>(null);
  const code = makeRegistrationCode(data.id, data.batchNumber);
  const detailPath = `/kelas-mandarin/peserta/${encodeURIComponent(data.id)}`;
  const [detailUrl, setDetailUrl] = useState(detailPath);

  useEffect(() => {
    setDetailUrl(`${window.location.origin}${detailPath}`);
  }, [detailPath]);

  useEffect(() => {
    if (!qrRef.current) return;
    renderQrToCanvas(qrRef.current, detailUrl, {
      size: 180,
      margin: 2,
      dark: cssVar("--ink", "#1f2937"),
      light: cssVar("--surface", "#ffffff"),
    });
  }, [detailUrl]);

  async function handleDownload() {
    try {
      setDownloading(true);
      const canvas = await drawRegistrationCard(data, code, detailUrl, locale);
      const link = document.createElement("a");
      link.download = `kartu-pendaftaran-${code}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    } finally {
      setDownloading(false);
    }
  }

  return (
    <div className="panel registration-card-panel">
      <div className="panel-heading">
        <div className="step" aria-hidden="true">
          ✓
        </div>
        <div>
          <h2>Pendaftaran berhasil</h2>
          <p className="sub">
            Simpan kartu pendaftaranmu sebagai bukti. Detail jadwal akan dikirim
            melalui WhatsApp.
          </p>
        </div>
      </div>

      <div className="registration-card">
        <div className="registration-card__header">
          <div>
            <BrandLogo
              size="sm"
              variant="light"
              wordmarkClassName="text-white tracking-[-0.02em] text-[20px]"
            />
            <div className="registration-card__program">Kelas Mandarin</div>
          </div>
          <span className="registration-card__badge">Kartu Pendaftaran</span>
        </div>

        <div className="registration-card__body">
          <div className="registration-card__rows">
            <Row label="Nama" value={data.fullName} />
            <Row label="Kelas Diminati" value={data.interestedClass} />
            <Row label="Batch" value={`Batch ${data.batchNumber}`} />
            <Row
              label="Tanggal Daftar"
              value={formatDate(data.registeredAt, locale)}
            />
            <Row label="Kode Pendaftaran" value={code} mono />
          </div>

          <div className="registration-card__qr">
            <div className="registration-card__qr-frame">
              <canvas
                ref={qrRef}
                className="registration-card__qr-canvas"
                aria-label="QR kode pendaftaran"
              />
            </div>
            <span className="registration-card__qr-label">
              Scan QR untuk lihat detail pendaftaran
            </span>
            <span className="registration-card__qr-code">{code}</span>
          </div>
        </div>

        <div className="registration-card__footer">
          Simpan kartu ini sebagai bukti pendaftaran.
        </div>
      </div>

      <button
        type="button"
        className="registration-card__download-btn"
        onClick={handleDownload}
        disabled={downloading}
      >
        <span className="registration-card__download-icon" aria-hidden="true">
          <Download size={20} />
        </span>
        <span className="registration-card__download-text">
          <span className="registration-card__download-title">
            {downloading ? "Menyiapkan kartu..." : "Download Kartu Pendaftaran"}
          </span>
          <span className="registration-card__download-sub">
            Simpan sebagai gambar PNG
          </span>
        </span>
      </button>
    </div>
  );
}

function Row({
  label,
  value,
  mono,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="registration-card__row">
      <span className="registration-card__label">{label}</span>
      <span className={`registration-card__value${mono ? " is-mono" : ""}`}>
        {value}
      </span>
    </div>
  );
}
