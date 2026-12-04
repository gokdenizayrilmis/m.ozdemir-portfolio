import { Suspense } from 'react';
import type { Metadata } from 'next';
import { buildPageMetadata } from '@/utils/seo';
import { notFound } from 'next/navigation';
import '../globals.css';
import { interFont, playfairFont, plexArabicFont } from '../fonts';
import Header from '@/components/public/Header';
import Footer from '@/components/public/Footer';
import StickyMobileBar from '@/components/public/StickyMobileBar';
import JsonLdSchema from '@/components/public/JsonLdSchema';
import UtmInitializer from '@/components/public/UtmInitializer';
import AnalyticsScripts from '@/components/public/AnalyticsScripts';
import CookieConsentBanner from '@/components/public/CookieConsentBanner';
import MotionProvider from '@/components/public/MotionProvider';
import { SITE_URL } from '@/constants/api-endpoints';
import {
  blogService,
  categoryService,
  settingsService,
  treatmentService,
} from '@/services';
import { getLatestUpdatedAt } from '@/utils/date';
import { hasTrackingTags } from '@/utils/analytics';
import {
  getDictionary,
  getDirection,
  getLanguageAlternates,
  isValidLocale,
  localizePath,
  LOCALE_META,
  LOCALES,
} from '@/i18n';
import {
  resolveLocalizedBlog,
  resolveLocalizedCategory,
  resolveLocalizedSettings,
  resolveLocalizedTreatment,
} from '@/i18n/localize-entities';

interface LocaleLayoutProps {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const effectiveLocale = isValidLocale(locale) ? locale : 'tr';
  const dict = getDictionary(effectiveLocale);
  const siteUrl = SITE_URL.replace(/\/$/, '');

  const alternates = getLanguageAlternates('/', effectiveLocale, siteUrl);
  // Home page social tags; every other page overrides them via buildPageMetadata.
  const social = buildPageMetadata({
    title: dict.meta.defaultTitle,
    description: dict.meta.defaultDescription,
    locale: effectiveLocale,
    dict,
    url: alternates.canonical,
  });

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: dict.meta.defaultTitle,
      template: dict.meta.titleTemplate,
    },
    description: dict.meta.defaultDescription,
    alternates,
    openGraph: { ...social.openGraph, title: dict.meta.defaultTitle },
    twitter: { ...social.twitter, title: dict.meta.defaultTitle },
  };
}

export default async function LocalePublicLayout({
  children,
  params,
}: LocaleLayoutProps) {
  const { locale } = await params;
  if (!isValidLocale(locale)) {
    notFound();
  }

  const dict = getDictionary(locale);
  const dir = getDirection(locale);
  const meta = LOCALE_META[locale];

  const [rawCategories, rawTreatments, rawBlogs, rawSettings] =
    await Promise.all([
      categoryService.getAll(),
      treatmentService.getAll(),
      blogService.getAll(),
      settingsService.getSettings(),
    ]);

  const categories = rawCategories.map((c) =>
    resolveLocalizedCategory(c, locale, dict)
  );
  const treatments = rawTreatments.map((t) =>
    resolveLocalizedTreatment(t, locale)
  );
  const blogs = rawBlogs.map((b) => resolveLocalizedBlog(b, locale));
  const settings = resolveLocalizedSettings(rawSettings, locale, dict);

  const phone = settings?.phoneNumbers?.[0] || '+90 552 265 64 36';
  const whatsappNumber = settings?.whatsAppNumber || '905522656436';
  const siteLastUpdatedAt =
    getLatestUpdatedAt([
      rawSettings,
      ...rawCategories,
      ...rawTreatments,
      ...rawBlogs,
    ])?.toISOString() ?? null;
  // Consent is only asked for when there is a Google tag that would use it.
  const trackingEnabled = hasTrackingTags(
    settings?.googleTagManagerId,
    settings?.googleAnalyticsId
  );
  const fontVariables = [
    interFont.variable,
    playfairFont.variable,
    locale === 'ar' ? plexArabicFont.variable : null,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <html lang={meta.htmlLang} dir={dir} className={fontVariables}>
      <body className="min-h-screen flex flex-col selection:bg-amber-100 selection:text-amber-900 font-sans">
        <MotionProvider>
          <Suspense fallback={null}>
            <AnalyticsScripts
              gtmId={settings?.googleTagManagerId}
              ga4Id={settings?.googleAnalyticsId}
            />
          </Suspense>
          <UtmInitializer />
          {/* Canonical (TR) settings: the clinic entity and its opening hours are
              identical on every locale, regardless of translation drift. */}
          <JsonLdSchema type="Clinic" settings={rawSettings} locale={locale} />
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:start-3 focus:z-[100] focus:px-4 focus:py-2.5 focus:rounded-xl focus:bg-espresso-900 focus:text-white focus:text-sm focus:font-semibold focus:shadow-lg"
          >
            {dict.nav.skipToContent}
          </a>
          <Header
            categories={categories}
            treatments={treatments}
            settings={settings}
            locale={locale}
          />
          <main
            id="main-content"
            tabIndex={-1}
            className="flex-grow pt-20 lg:pt-[84px] focus:outline-none"
          >
            {children}
          </main>
          <Footer
            categories={categories}
            settings={settings}
            lastUpdatedAt={siteLastUpdatedAt}
            locale={locale}
            showCookiePreferences={trackingEnabled}
          />
          <StickyMobileBar
            phone={phone}
            whatsappNumber={whatsappNumber}
            locale={locale}
          />
          {trackingEnabled && (
            <CookieConsentBanner
              labels={dict.cookieConsent}
              policyHref={localizePath('/cerez-politikasi', locale)}
            />
          )}
        </MotionProvider>
      </body>
    </html>
  );
}
