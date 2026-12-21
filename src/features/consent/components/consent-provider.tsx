"use client";

import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { ConsentBanner } from "./consent-banner";

export type ConsentChoice = "accepted" | "rejected";

type ConsentContextValue = {
  choice: ConsentChoice | null;
  ready: boolean;
  accept: () => void;
  reject: () => void;
  openSettings: () => void;
};

const STORAGE_KEY = "mandaozi-cookie-consent";

const ConsentContext = createContext<ConsentContextValue | null>(null);

function readStoredChoice(): ConsentChoice | null {
  if (typeof window === "undefined") return null;
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    if (value === "accepted" || value === "rejected") return value;
    return null;
  } catch {
    return null;
  }
}

export function ConsentProvider({ children }: { children: React.ReactNode }) {
  const [choice, setChoice] = useState<ConsentChoice | null>(null);
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const stored = readStoredChoice();
    setChoice(stored);
    setReady(true);
    setOpen(stored === null);
  }, []);

  const persist = useCallback((next: ConsentChoice) => {
    setChoice(next);
    setOpen(false);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage failures; choice still applies for this session.
    }
  }, []);

  const value = useMemo<ConsentContextValue>(
    () => ({
      choice,
      ready,
      accept: () => persist("accepted"),
      reject: () => persist("rejected"),
      openSettings: () => setOpen(true),
    }),
    [choice, ready, persist],
  );

  return (
    <ConsentContext.Provider value={value}>
      {children}
      {ready && choice === "accepted" ? (
        <>
          <Analytics />
          <SpeedInsights />
        </>
      ) : null}
      {ready ? (
        <ConsentBanner open={open} onClose={() => setOpen(false)} />
      ) : null}
    </ConsentContext.Provider>
  );
}

export function useConsent() {
  const ctx = useContext(ConsentContext);
  if (!ctx) {
    throw new Error("useConsent must be used within ConsentProvider");
  }
  return ctx;
}
