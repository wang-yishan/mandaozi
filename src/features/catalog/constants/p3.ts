import type { LucideIcon } from "lucide-react";
import { BarChart3, Bell, Map as MapIcon } from "lucide-react";
import {
  getP3PlaceholderMeta,
  P3_PLACEHOLDERS as P3_PLACEHOLDER_META,
  type P3Id,
  type P3PlaceholderMeta,
} from "@mandaozi/business/catalog";

export type { P3Id, P3PlaceholderMeta };

export interface P3Placeholder extends P3PlaceholderMeta {
  icon: LucideIcon;
}

const P3_ICONS: Record<P3Id, LucideIcon> = {
  "p3-home-insights": BarChart3,
  "p3-notification-center": Bell,
  "p3-world-journey": MapIcon,
};

export const P3_PLACEHOLDERS: P3Placeholder[] = P3_PLACEHOLDER_META.map(
  (item) => ({
    ...item,
    icon: P3_ICONS[item.id],
  }),
);

export function getP3Placeholder(id: string): P3Placeholder | undefined {
  return P3_PLACEHOLDERS.find((p) => p.id === id);
}
