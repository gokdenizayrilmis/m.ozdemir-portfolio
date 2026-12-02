const SCHEMA_DAYS = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
] as const;

// Day-name prefixes (lowercase) for the languages the admin may type working hours in.
const DAY_ALIASES: string[][] = [
  ['pazartesi', 'pzt', 'monday', 'mon', 'الاثنين', 'الإثنين'],
  ['salı', 'sali', 'tuesday', 'tue', 'الثلاثاء'],
  ['çarşamba', 'carsamba', 'wednesday', 'wed', 'الأربعاء', 'الاربعاء'],
  ['perşembe', 'persembe', 'thursday', 'thu', 'الخميس'],
  ['cuma', 'friday', 'fri', 'الجمعة'],
  ['cumartesi', 'saturday', 'sat', 'السبت'],
  ['pazar', 'sunday', 'sun', 'الأحد', 'الاحد'],
];

const DEFAULT_DAYS = SCHEMA_DAYS.slice(0, 6);
const DEFAULT_OPENS = '09:30';
const DEFAULT_CLOSES = '17:00';

function findDayIndex(token: string): number {
  const t = token.trim().toLocaleLowerCase('tr');
  if (!t) return -1;
  // Longest alias first so "cumartesi" is not matched as "cuma" and "pazartesi" not as "pazar".
  let best = -1;
  let bestLen = 0;
  DAY_ALIASES.forEach((aliases, idx) => {
    for (const alias of aliases) {
      if (t.startsWith(alias) && alias.length > bestLen) {
        best = idx;
        bestLen = alias.length;
      }
    }
  });
  return best;
}

function normalizeTime(value: string): string {
  const [h, m] = value.replace('.', ':').split(':');
  return `${h.padStart(2, '0')}:${(m ?? '00').padStart(2, '0')}`;
}

export interface OpeningHoursSpec {
  '@type': 'OpeningHoursSpecification';
  dayOfWeek: string[];
  opens: string;
  closes: string;
}

/**
 * Converts the free-text working hours entered in the CMS
 * (e.g. "Pazartesi - Cumartesi: 09:30 - 17:00") into a schema.org
 * OpeningHoursSpecification, so structured data never drifts from
 * what the site displays.
 */
export function parseOpeningHours(text?: string | null): OpeningHoursSpec {
  const source = (text || '').trim();

  const timeMatch = source.match(
    /(\d{1,2}[:.]\d{2})\s*[-–—]\s*(\d{1,2}[:.]\d{2})/
  );
  const opens = timeMatch ? normalizeTime(timeMatch[1]) : DEFAULT_OPENS;
  const closes = timeMatch ? normalizeTime(timeMatch[2]) : DEFAULT_CLOSES;

  let days: string[] = [...DEFAULT_DAYS];
  const dayPart = timeMatch ? source.slice(0, timeMatch.index) : source;
  const rangeMatch = dayPart.match(/([^\s:,–—-]+)\s*[-–—]\s*([^\s:,–—-]+)/u);
  if (rangeMatch) {
    const start = findDayIndex(rangeMatch[1]);
    const end = findDayIndex(rangeMatch[2]);
    if (start >= 0 && end >= start) {
      days = SCHEMA_DAYS.slice(start, end + 1);
    }
  }

  return {
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: days,
    opens,
    closes,
  };
}

/** Extracts a Turkish 5-digit postal code (e.g. "34158") from a free-text address. */
export function extractPostalCode(address?: string | null): string | undefined {
  return address?.match(/\b(\d{5})\b/)?.[1];
}
