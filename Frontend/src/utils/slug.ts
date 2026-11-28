const TURKISH_CHAR_MAP: Record<string, string> = {
  ğ: 'g',
  Ğ: 'g',
  ü: 'u',
  Ü: 'u',
  ş: 's',
  Ş: 's',
  ı: 'i',
  İ: 'i',
  ö: 'o',
  Ö: 'o',
  ç: 'c',
  Ç: 'c',
};

export function slugifyTurkish(
  input: string,
  trimEdges: boolean = true
): string {
  const base = input
    .split('')
    .map((ch) => TURKISH_CHAR_MAP[ch] ?? ch)
    .join('')
    .toLowerCase();

  const normalized = (trimEdges ? base.trim() : base.trimStart())
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/[\s_-]+/g, '-');

  return trimEdges
    ? normalized.replace(/^-+|-+$/g, '')
    : normalized.replace(/^-+/g, '');
}
