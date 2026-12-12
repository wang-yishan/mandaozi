import type { ReactNode } from "react";

// Passthrough root layout. The real <html>/<body> is in app/[lang]/layout.tsx.
// A self-contained app/not-found.tsx handles root-level 404s.
export default function RootLayout({ children }: { children: ReactNode }) {
  return children;
}
