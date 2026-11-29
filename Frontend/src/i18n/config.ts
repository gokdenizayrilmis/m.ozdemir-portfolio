export const LOCALES = ['tr', 'en', 'ar'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'tr';

export interface LocaleMeta {
  code: Locale;
  shortLabel: string;
  nativeLabel: string;
  dir: 'ltr' | 'rtl';
  ogLocale: string;
  htmlLang: string;
}

export const LOCALE_META: Record<Locale, LocaleMeta> = {
  tr: {
    code: 'tr',
    shortLabel: 'TR',
    nativeLabel: 'Türkçe',
    dir: 'ltr',
    ogLocale: 'tr_TR',
    htmlLang: 'tr',
  },
  en: {
    code: 'en',
    shortLabel: 'EN',
    nativeLabel: 'English',
    dir: 'ltr',
    ogLocale: 'en_US',
    htmlLang: 'en',
  },
  ar: {
    code: 'ar',
    shortLabel: 'AR',
    nativeLabel: 'العربية',
    dir: 'rtl',
    ogLocale: 'ar_SA',
    htmlLang: 'ar',
  },
};

export function isValidLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value);
}

export function getDirection(locale: Locale): 'ltr' | 'rtl' {
  return LOCALE_META[locale]?.dir ?? 'ltr';
}

export function localizePath(path: string, locale: Locale): string {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  if (locale === DEFAULT_LOCALE) {
    return normalized;
  }

  if (normalized === '/') {
    return `/${locale}`;
  }

  if (normalized.startsWith('/#')) {
    return `/${locale}${normalized.slice(1)}`;
  }

  return `/${locale}${normalized}`;
}

export function stripLocaleFromPathname(pathname: string): string {
  if (!pathname) return '/';
  for (const loc of LOCALES) {
    if (pathname === `/${loc}`) {
      return '/';
    }
    if (pathname.startsWith(`/${loc}/`)) {
      return pathname.slice(loc.length + 1);
    }
  }
  return pathname;
}

export function getLanguageAlternates(
  path: string,
  locale: Locale,
  siteUrl: string
) {
  const baseUrl = siteUrl.replace(/\/$/, '');
  const cleanPath = stripLocaleFromPathname(path);

  const buildUrl = (targetLocale: Locale) => {
    const localized = localizePath(cleanPath, targetLocale);
    return localized === '/' ? baseUrl : `${baseUrl}${localized}`;
  };

  return {
    canonical: buildUrl(locale),
    languages: {
      tr: buildUrl('tr'),
      en: buildUrl('en'),
      ar: buildUrl('ar'),
      'x-default': buildUrl('tr'),
    },
  };
}
