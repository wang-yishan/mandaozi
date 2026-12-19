import type { Metadata } from "next";
import { getTranslations } from "@/i18n/server";
import { PracticePage } from "@/features/practice/basic";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const t = await getTranslations({ locale: lang, namespace: "nav" });
  const base = "/dashboard/practice";
  return { title: t("practice"), alternates: { languages: { id: `/id${base}`, en: `/en${base}`, "x-default": `/id${base}` } } };
}

export default function Page() {
  return <PracticePage />;
}
