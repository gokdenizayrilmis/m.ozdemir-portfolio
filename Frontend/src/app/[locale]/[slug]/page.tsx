import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { SITE_URL } from '@/constants/api-endpoints';
import { categoryService, treatmentService, settingsService } from '@/services';
import JsonLdSchema from '@/components/public/JsonLdSchema';
import FaqAccordion from '@/components/public/FaqAccordion';
import ContactActionButtons from '@/components/public/ContactActionButtons';
import TreatmentMobileCategoryMenu from '@/components/public/TreatmentMobileCategoryMenu';
import {
  ChevronRight,
  Layers,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { resolveMediaUrl } from '@/utils/cn';
import { formatLocalizedDate, getEffectiveUpdatedAt } from '@/utils/date';
import {
  DEFAULT_LOCALE,
  getDictionary,
  getLanguageAlternates,
  isValidLocale,
  LOCALE_META,
  localizePath,
} from '@/i18n';
import {
  resolveLocalizedCategory,
  resolveLocalizedSettings,
  resolveLocalizedTreatment,
} from '@/i18n/localize-entities';

interface PageProps {
  params: Promise<{ locale: string; slug: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale: rawLocale, slug } = await params;
  const locale = isValidLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;
  const dict = getDictionary(locale);
  const rawTreatment = await treatmentService.getBySlug(slug);

  if (!rawTreatment) {
    return {
      title: dict.treatmentDetail.notFoundTitle,
      description: dict.treatmentDetail.notFoundDesc,
    };
  }

  const treatment = resolveLocalizedTreatment(rawTreatment, locale);
  const seo = treatment.seo;
  const title =
    seo?.metaTitle || `${treatment.title} | Prof. Dr. Mustafa Özdemir`;
  const description = seo?.metaDescription || treatment.summary;
  const alternates = getLanguageAlternates(
    `/${treatment.slug}`,
    locale,
    SITE_URL
  );
  const canonicalUrl = seo?.canonicalUrl?.trim() || alternates.canonical;
  const ogImage = resolveMediaUrl(seo?.ogImageUrl || treatment.coverImageUrl);

  return {
    title,
    description,
    keywords: seo?.focusKeywords?.join(', '),
    alternates: {
      canonical: canonicalUrl,
      languages: alternates.languages,
    },
    robots: {
      index: !seo?.noIndex,
      follow: !seo?.noIndex,
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: 'Prof. Dr. Mustafa Özdemir Kliniği',
      locale: LOCALE_META[locale].ogLocale,
      type: 'article',
      images: ogImage ? [{ url: ogImage, alt: treatment.title }] : undefined,
    },
  };
}

export default async function TreatmentDetailPage({ params }: PageProps) {
  const { locale: rawLocale, slug } = await params;
  const locale = isValidLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;
  const dict = getDictionary(locale);

  const [rawTreatment, rawSettings, rawCategories, rawAllTreatments] =
    await Promise.all([
      treatmentService.getBySlug(slug),
      settingsService.getSettings(),
      categoryService.getAll(),
      treatmentService.getAll(),
    ]);

  if (!rawTreatment) {
    notFound();
  }

  const treatment = resolveLocalizedTreatment(rawTreatment, locale);
  const settings = resolveLocalizedSettings(rawSettings, locale, dict);
  const categories = rawCategories.map((c) =>
    resolveLocalizedCategory(c, locale, dict)
  );
  const allTreatments = rawAllTreatments.map((t) =>
    resolveLocalizedTreatment(t, locale)
  );

  const sortedCategoryTreatments = allTreatments
    .filter((t) => t.categorySlug === treatment.categorySlug)
    .sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));

  const matchedCategory = categories.find(
    (c) => c.slug === treatment.categorySlug
  );
  const fallbackCategoryTitle =
    dict.treatmentsShowcase.categoryFallbacks[treatment.categorySlug]?.title;
  const categoryLabel =
    matchedCategory?.title ||
    fallbackCategoryTitle ||
    treatment.categorySlug.replace(/-/g, ' ');

  const phone = settings?.phoneNumbers?.[0] || '+90 552 265 64 36';
  const whatsappNumber = settings?.whatsAppNumber || '905522656436';
  const whatsappMessage = dict.buttons.whatsappTreatmentMsg.replace(
    '{title}',
    treatment.title
  );

  const imageUrl = resolveMediaUrl(
    treatment.coverImageUrl,
    '/corporate/hero-showroom.jpg'
  );
  const lastUpdatedDate = getEffectiveUpdatedAt(
    rawTreatment.createdAt,
    rawTreatment.updatedAt
  );
  const formattedLastUpdated = formatLocalizedDate(lastUpdatedDate, locale);

  return (
    <div className="bg-clinic-canvas min-h-screen py-8 sm:py-10">
      <JsonLdSchema
        type="Treatment"
        treatment={treatment}
        settings={settings}
        locale={locale}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        {/* 1. Top Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-2 text-xs text-espresso-800/65 font-medium"
        >
          <Link
            href={localizePath('/', locale)}
            className="hover:text-bronze-700 transition"
          >
            {dict.treatmentDetail.home}
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-bronze-400 shrink-0 rtl:rotate-180" />
          <Link
            href={localizePath(`/kategori/${treatment.categorySlug}`, locale)}
            className="hover:text-bronze-700 transition"
          >
            {categoryLabel}
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-bronze-400 shrink-0 rtl:rotate-180" />
          <span className="text-espresso-900 font-semibold truncate">
            {treatment.title}
          </span>
        </nav>

        {/* Mobile Collapsible Category Switcher */}
        <TreatmentMobileCategoryMenu
          categoryLabel={categoryLabel}
          treatments={sortedCategoryTreatments}
          activeSlug={treatment.slug}
          locale={locale}
          menuTitle={`${categoryLabel} — ${dict.treatmentDetail.mobileOtherTreatments} (${sortedCategoryTreatments.length})`}
        />

        {/* Unified 2-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* 2. LEFT COLUMN: Sticky Category Menu + Contact Card */}
          <aside className="hidden lg:block lg:col-span-4 lg:sticky lg:top-28 space-y-6">
            <div className="bg-white rounded-3xl border border-bronze-200/80 shadow-sm overflow-hidden">
              <div className="px-6 py-4 bg-gradient-to-r from-peach-50/90 via-clinic-canvas to-peach-50/50 border-b border-bronze-200/70 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-bronze-600/10 border border-bronze-300/60 flex items-center justify-center text-bronze-700 shrink-0">
                    <Layers className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <span className="block text-[11px] font-bold uppercase tracking-wider text-bronze-700">
                      {dict.treatmentDetail.specialtyEyebrow}
                    </span>
                    <h2 className="text-base font-sans font-extrabold text-espresso-900 truncate">
                      {categoryLabel}
                    </h2>
                  </div>
                </div>
                <span className="shrink-0 px-2.5 py-1 rounded-full bg-white border border-bronze-200 text-[11px] font-bold text-bronze-800">
                  {sortedCategoryTreatments.length}{' '}
                  {dict.treatmentDetail.treatmentCountSuffix}
                </span>
              </div>

              <nav
                aria-label={`${categoryLabel} ${dict.treatmentDetail.treatmentCountSuffix}`}
                className="max-h-[460px] overflow-y-auto divide-y divide-bronze-100/70"
              >
                {sortedCategoryTreatments.map((item) => {
                  const isActive = item.slug === treatment.slug;
                  return (
                    <Link
                      key={item.id}
                      href={localizePath(`/${item.slug}`, locale)}
                      aria-current={isActive ? 'page' : undefined}
                      className={`group flex items-center justify-between gap-3 px-5 py-3.5 text-xs sm:text-[13.5px] transition-all ${
                        isActive
                          ? 'border-s-4 border-s-bronze-600 bg-peach-50/90 font-bold text-espresso-900'
                          : 'border-s-4 border-s-transparent text-espresso-800/80 hover:bg-peach-50/40 hover:text-espresso-900 font-medium'
                      }`}
                    >
                      <span className="leading-snug">{item.title}</span>
                      <ChevronRight
                        className={`w-4 h-4 shrink-0 transition-transform rtl:rotate-180 ${
                          isActive
                            ? 'text-bronze-700 translate-x-0.5 rtl:-translate-x-0.5'
                            : 'text-bronze-300 group-hover:text-bronze-600 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5'
                        }`}
                      />
                    </Link>
                  );
                })}
              </nav>
            </div>

            <div className="bg-white rounded-3xl p-6 border border-bronze-200/80 shadow-sm space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-peach-50 border border-peach-200 flex items-center justify-center text-bronze-700 shrink-0">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-sans font-extrabold text-espresso-900">
                    {dict.treatmentDetail.appointmentCardTitle}
                  </h3>
                  <p className="text-[11px] text-espresso-800/70">
                    {dict.treatmentDetail.appointmentCardSubtitle}
                  </p>
                </div>
              </div>

              <p className="text-xs text-espresso-800/80 leading-relaxed">
                <strong>{treatment.title}</strong>{' '}
                {dict.treatmentDetail.appointmentCardDescSuffix}
              </p>

              <ContactActionButtons
                phone={phone}
                whatsappNumber={whatsappNumber}
                whatsappMessage={whatsappMessage}
                callLabel={dict.buttons.callClinic}
                whatsappLabel={dict.buttons.whatsappReach}
                layout="stack"
                sourcePageSlug={`/${treatment.slug}`}
              />
            </div>
          </aside>

          {/* 3. RIGHT COLUMN */}
          <div className="lg:col-span-8 space-y-6">
            <article className="bg-white rounded-3xl border border-stone-200/80 shadow-sm overflow-hidden">
              <div className="p-6 sm:p-8 pb-4 space-y-3">
                <span className="inline-block px-3.5 py-1 rounded-full bg-peach-50 text-bronze-800 border border-peach-200/80 text-xs font-bold uppercase tracking-wider">
                  {categoryLabel} • Prof. Dr. Mustafa Özdemir
                </span>

                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-sans font-extrabold tracking-tight text-espresso-900 leading-tight">
                  {treatment.title}
                </h1>

                {treatment.summary && (
                  <p className="text-sm sm:text-base text-espresso-800/80 leading-relaxed">
                    {treatment.summary}
                  </p>
                )}
              </div>

              {imageUrl && (
                <div className="px-6 sm:px-8">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={imageUrl}
                    alt={treatment.title}
                    fetchPriority="high"
                    decoding="async"
                    className="aspect-[16/9] max-h-[380px] w-full object-cover rounded-2xl border border-stone-200/60 shadow-sm"
                  />
                </div>
              )}

              <div className="p-6 sm:p-8 pt-6 prose-medical">
                <div
                  dangerouslySetInnerHTML={{ __html: treatment.htmlContent }}
                />
              </div>
            </article>

            {treatment.faqs && treatment.faqs.length > 0 && (
              <FaqAccordion
                faqs={treatment.faqs}
                title={`${treatment.title} ${dict.treatmentDetail.faqTitleSuffix}`}
                subtitle={dict.treatmentDetail.faqSubtitle}
              />
            )}

            <div className="p-5 bg-peach-50/70 border border-peach-200/80 rounded-2xl flex items-start gap-3.5 text-xs text-espresso-800/85 leading-relaxed">
              <ShieldAlert className="w-5 h-5 text-bronze-700 shrink-0 mt-0.5" />
              <div className="flex-1">
                <strong className="text-espresso-900">
                  {dict.treatmentDetail.ministryNoticeTitle}
                </strong>
                <p className="mt-1">
                  {settings?.legalNotice || dict.footer.defaultLegalNotice}
                </p>
                {formattedLastUpdated && lastUpdatedDate && (
                  <p className="mt-2.5 pt-2.5 border-t border-peach-200/80 text-[11px] text-espresso-800/75">
                    {dict.footer.lastUpdatedLabel}:{' '}
                    <time
                      dateTime={lastUpdatedDate.toISOString()}
                      className="font-semibold text-espresso-900"
                    >
                      {formattedLastUpdated}
                    </time>
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
