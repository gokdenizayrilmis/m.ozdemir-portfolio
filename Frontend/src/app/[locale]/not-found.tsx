'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { getDictionary, isValidLocale, localizePath, DEFAULT_LOCALE } from '@/i18n';

/**
 * Localized 404 rendered inside the [locale] layout, so it keeps the
 * correct <html lang/dir>, header, footer and contact actions.
 */
export default function LocaleNotFound() {
  const params = useParams<{ locale?: string }>();
  const locale =
    params?.locale && isValidLocale(params.locale) ? params.locale : DEFAULT_LOCALE;
  const dict = getDictionary(locale);
  const t = dict.notFoundPage;

  return (
    <div className="bg-[#FAF8F5] min-h-[60vh] flex items-center py-16 sm:py-24">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 text-center space-y-6">
        <p className="text-6xl sm:text-7xl font-serif font-bold text-bronze-700" aria-hidden="true">
          {t.code}
        </p>
        <h1 className="text-2xl sm:text-3xl font-sans font-extrabold tracking-tight text-espresso-900">
          {t.title}
        </h1>
        <p className="text-sm sm:text-base text-espresso-800/90 leading-relaxed">
          {t.description}
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link
            href={localizePath('/', locale)}
            className="inline-flex items-center justify-center px-6 py-3 rounded-full bg-espresso-900 hover:bg-espresso-800 text-white text-sm font-semibold transition"
          >
            {t.homeCta}
          </Link>
          <Link
            href={localizePath('/blog', locale)}
            className="inline-flex items-center justify-center px-6 py-3 rounded-full border border-bronze-300 bg-white hover:bg-peach-50 text-espresso-900 text-sm font-semibold transition"
          >
            {t.blogCta}
          </Link>
        </div>
      </div>
    </div>
  );
}
