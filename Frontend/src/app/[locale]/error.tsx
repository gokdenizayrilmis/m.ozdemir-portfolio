'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { getDictionary, isValidLocale, localizePath, DEFAULT_LOCALE } from '@/i18n';

/**
 * Localized error boundary for public pages, e.g. when the API is down while
 * a page is rendered for the first time. Rendered inside the [locale] layout,
 * so header, footer and contact actions stay available.
 */
export default function LocaleError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const params = useParams<{ locale?: string }>();
  const locale =
    params?.locale && isValidLocale(params.locale) ? params.locale : DEFAULT_LOCALE;
  const t = getDictionary(locale).errorPage;

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div role="alert" className="bg-[#FAF8F5] min-h-[60vh] flex items-center py-16 sm:py-24">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 text-center space-y-6">
        <h1 className="text-2xl sm:text-3xl font-sans font-extrabold tracking-tight text-espresso-900">
          {t.title}
        </h1>
        <p className="text-sm sm:text-base text-espresso-800/90 leading-relaxed">
          {t.description}
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center justify-center px-6 py-3 rounded-full bg-espresso-900 hover:bg-espresso-800 text-white text-sm font-semibold transition"
          >
            {t.retryCta}
          </button>
          <Link
            href={localizePath('/', locale)}
            className="inline-flex items-center justify-center px-6 py-3 rounded-full border border-bronze-300 bg-white hover:bg-peach-50 text-espresso-900 text-sm font-semibold transition"
          >
            {t.homeCta}
          </Link>
        </div>
      </div>
    </div>
  );
}
