"use client";

import { useEffect, useRef, useState } from "react";

const TOP_THRESHOLD = 56;
const DELTA_THRESHOLD = 8;

/**
 * Returns whether the mobile bottom nav should be visible based on scroll direction.
 * - Near top: always visible
 * - Scroll down: hidden
 * - Scroll up: visible
 */
export function useBottomNavVisibility() {
  const [isVisible, setIsVisible] = useState(true);
  const lastScrollYRef = useRef(0);

  useEffect(() => {
    lastScrollYRef.current = window.scrollY;

    const onScroll = () => {
      const currentY = window.scrollY;
      const delta = currentY - lastScrollYRef.current;

      if (Math.abs(delta) < DELTA_THRESHOLD) return;

      if (currentY <= TOP_THRESHOLD) {
        setIsVisible(true);
      } else if (delta > 0) {
        setIsVisible(false);
      } else {
        setIsVisible(true);
      }

      lastScrollYRef.current = currentY;
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return isVisible;
}
