/**
 * JSON message source backed by next-intl's per-request message cache.
 *
 * Implements IMessageSource. This is the infrastructure adapter that reads
 * translation bundles already loaded by next-intl's getRequestConfig.
 *
 * Liskov Substitution: any IMessageSource (this, FallbackMessageSource,
 * EmptyMessageSource, or a future DBSource) can be swapped in without
 * changing TranslationService.
 */

import type { AppLocale, IMessageSource, MessageNamespace } from "../core/types";
import { getMessages } from "next-intl/server";

export class JsonMessageSource implements IMessageSource {
  constructor(private readonly locale: AppLocale) {}

  async load(
    _locale: AppLocale,
    namespace: MessageNamespace,
  ): Promise<Record<string, unknown>> {
    const messages = await getMessages();
    const ns = messages[namespace];
    return ns && typeof ns === "object" ? (ns as Record<string, unknown>) : {};
  }

  has(_locale: AppLocale, _namespace: MessageNamespace, _key: string): boolean {
    // Synchronous "quick check" — async sources may return false negatives.
    // The authoritative has() lives in the UI adapter via useMessages().
    return false;
  }
}
