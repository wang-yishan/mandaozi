/**
 * Open/Closed namespace registry.
 *
 * Add a new feature namespace by calling register() once — no changes to
 * TranslationService, request.ts, or any consumer are required.
 *
 * Namespaces can also be bound to a custom IMessageSource, which keeps the
 * registry substitutable (Liskov Substitution Principle).
 */

import type { IMessageSource, MessageNamespace } from "./types";

export class NamespaceRegistry {
  private namespaces = new Set<MessageNamespace>();
  private sources = new Map<string, IMessageSource>();

  /**
   * Register one or more namespaces. Safe to call multiple times; duplicates
   * are ignored.
   */
  register(...names: MessageNamespace[]): void {
    for (const name of names) {
      this.namespaces.add(name);
    }
  }

  /** Whether a namespace is known to the registry. */
  has(namespace: MessageNamespace): boolean {
    return this.namespaces.has(namespace);
  }

  /** All registered namespaces, in insertion order. */
  all(): readonly MessageNamespace[] {
    return Array.from(this.namespaces);
  }

  /** Bind a message source to a namespace (optional). */
  useSource(namespace: MessageNamespace, source: IMessageSource): void {
    this.sources.set(namespace, source);
  }

  /** Resolve the message source for a namespace, if one is bound. */
  sourceFor(namespace: MessageNamespace): IMessageSource | undefined {
    return this.sources.get(namespace);
  }
}

/** Singleton registry used across the i18n layer. */
export const namespaceRegistry = new NamespaceRegistry();

// Register built-in namespaces at module load.
namespaceRegistry.register(
  "common",
  "nav",
  "auth",
  "landing",
  "classes",
  "courses",
  "dashboard",
  "profile",
  "onboarding",
);
