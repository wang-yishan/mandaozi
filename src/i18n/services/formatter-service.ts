/**
 * Formatter domain service.
 *
 * Single responsibility: locale-aware date and number formatting. Wraps the
 * browser/intl APIs so the UI layer never calls Intl directly.
 */

import type { AppLocale, IFormatterService } from "../core/types";
import { toIntlLocale } from "../formatters";

export class FormatterService implements IFormatterService {
  formatDate(
    value: Date | string | number,
    locale: AppLocale,
    options: Intl.DateTimeFormatOptions = {
      day: "numeric",
      month: "long",
      year: "numeric",
    },
  ): string {
    const d = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(d.getTime())) return "—";
    return new Intl.DateTimeFormat(toIntlLocale(locale), options).format(d);
  }

  formatNumber(
    value: number,
    locale: AppLocale,
    options?: Intl.NumberFormatOptions,
  ): string {
    return new Intl.NumberFormat(toIntlLocale(locale), options).format(value);
  }
}
