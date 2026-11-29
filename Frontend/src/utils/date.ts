const DATE_FORMATTERS: Record<'tr' | 'en' | 'ar', Intl.DateTimeFormat> = {
  tr: new Intl.DateTimeFormat('tr-TR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Europe/Istanbul',
  }),
  en: new Intl.DateTimeFormat('en-US', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Europe/Istanbul',
  }),
  ar: new Intl.DateTimeFormat('ar-u-ca-gregory', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Europe/Istanbul',
  }),
};

export interface TimestampedEntity {
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}

export function parseValidDate(value?: string | Date | null): Date | null {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  // Filter out .NET DateTime.MinValue (0001-01-01) or invalid sentinel years
  if (date.getUTCFullYear() < 2000) return null;
  return date;
}

export function getEffectiveUpdatedAt(
  createdAt?: string | null,
  updatedAt?: string | null,
  publishedAt?: string | null
): Date | null {
  const candidates = [
    parseValidDate(createdAt),
    parseValidDate(updatedAt),
    parseValidDate(publishedAt),
  ].filter((d): d is Date => d !== null);

  if (candidates.length === 0) return null;

  return candidates.reduce((latest, current) =>
    current.getTime() > latest.getTime() ? current : latest
  );
}

export function getLatestUpdatedAt(
  items: Array<TimestampedEntity | null | undefined>
): Date | null {
  let latest: Date | null = null;

  for (const item of items) {
    if (!item) continue;
    const effective = getEffectiveUpdatedAt(
      item.createdAt,
      item.updatedAt,
      item.publishedAt
    );
    if (effective && (!latest || effective.getTime() > latest.getTime())) {
      latest = effective;
    }
  }

  return latest;
}

export function formatLocalizedDate(
  value?: Date | string | null,
  locale: 'tr' | 'en' | 'ar' = 'tr'
): string | null {
  const date = parseValidDate(value);
  if (!date) return null;
  const formatter = DATE_FORMATTERS[locale] ?? DATE_FORMATTERS.tr;
  return formatter.format(date);
}

export function formatTurkishDate(value?: Date | string | null): string | null {
  return formatLocalizedDate(value, 'tr');
}
