const TURKISH_DATE_FORMATTER = new Intl.DateTimeFormat('tr-TR', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'Europe/Istanbul',
});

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

export function formatTurkishDate(value?: Date | string | null): string | null {
  const date = parseValidDate(value);
  if (!date) return null;
  return TURKISH_DATE_FORMATTER.format(date);
}
