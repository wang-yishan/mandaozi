import { createNavigation } from "next-intl/navigation";
import { routing } from "./routing";

// Locale-aware navigation wrappers. Use these instead of next/link and
// next/navigation so paths stay under the active /id or /en prefix.
export const { Link, redirect, usePathname, useRouter, getPathname } =
  createNavigation(routing);
