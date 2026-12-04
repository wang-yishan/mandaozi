"use client";

import { useEffect, useRef } from "react";
import { useWorldPrototypeProgress } from "../hooks/use-world-prototype-progress";
import type { WorldPrototypeProgress } from "../types/progress";

export function WorldProgressHydrator({
  progress,
}: {
  progress: WorldPrototypeProgress;
}) {
  const hydrate = useWorldPrototypeProgress((s) => s.hydrateFromServer);
  const lastKeyRef = useRef<string>("");

  useEffect(() => {
    const key = JSON.stringify(progress);
    if (key === lastKeyRef.current) return;
    lastKeyRef.current = key;
    hydrate(progress);
  }, [progress, hydrate]);

  return null;
}
