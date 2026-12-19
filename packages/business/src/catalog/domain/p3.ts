export type P3Id =
  | "p3-home-insights"
  | "p3-notification-center"
  | "p3-world-journey";

export type P3PlaceholderMeta = {
  id: P3Id;
  label: string;
  title: string;
  desc: string;
  source: "#5" | "#7" | "#10";
};

export const P3_PLACEHOLDERS: P3PlaceholderMeta[] = [
  {
    id: "p3-home-insights",
    label: "Home Insights",
    title: "#5 Home Insights / Period Filter",
    desc: "Placeholder P3 untuk filter periode Home (Hari Ini/Minggu Ini/Bulan Ini) dan insight dashboard. Fitur ini akan diimplementasikan pada tahap P3 berikutnya.",
    source: "#5",
  },
  {
    id: "p3-notification-center",
    label: "Notification Center",
    title: "#7 Notification Center",
    desc: "Placeholder P3 untuk panel notifikasi Home / Notification Center. Fitur ini akan diimplementasikan pada tahap P3 berikutnya.",
    source: "#7",
  },
  {
    id: "p3-world-journey",
    label: "World Journey",
    title: "#10 World Journey",
    desc: "Placeholder P3 untuk penyederhanaan/alur World Journey. Fitur ini akan diimplementasikan pada tahap P3 berikutnya.",
    source: "#10",
  },
];

export function getP3PlaceholderMeta(id: string): P3PlaceholderMeta | undefined {
  return P3_PLACEHOLDERS.find((p) => p.id === id);
}
