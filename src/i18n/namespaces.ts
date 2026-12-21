/**
 * Registry of message namespaces.
 * Add a new feature by:
 * 1) creating messages/id/<name>.json and messages/en/<name>.json
 * 2) adding "<name>" here
 */
export const messageNamespaces = [
  "common",
  "nav",
  "auth",
  "landing",
  "classes",
  "courses",
  "dashboard",
  "profile",
  "onboarding",
  "playground",
  "legal",
  "terms",
  "contact",
  "communityGuidelines",
  "community",
  "cookiePolicy",
  "refunds",
  "pricing",
] as const;

export type MessageNamespace = (typeof messageNamespaces)[number];
