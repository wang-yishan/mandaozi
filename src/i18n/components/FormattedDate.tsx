import type { AppLocale } from "../routing";
import { formatDate } from "../formatters";

type Props = {
  value: Date | string | number;
  locale: AppLocale;
  options?: Intl.DateTimeFormatOptions;
  className?: string;
};

export function FormattedDate({ value, locale, options, className }: Props) {
  return <time className={className}>{formatDate(value, locale, options)}</time>;
}
