import type { Metadata } from "next";
import { PlaygroundMenuPage } from "@/features/playground/menu";

export const metadata: Metadata = {
  title: "Playground",
  alternates: {
    languages: {
      id: "/id/playground",
      en: "/en/playground",
      "x-default": "/id/playground",
    },
  },
};

export default function Page() {
  return <PlaygroundMenuPage />;
}
