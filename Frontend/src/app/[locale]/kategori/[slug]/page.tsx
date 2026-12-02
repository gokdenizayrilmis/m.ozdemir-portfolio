import { Metadata } from 'next';
import { buildPageMetadata } from '@/utils/seo';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { SITE_URL } from '@/constants/api-endpoints';
import { categoryService, treatmentService } from '@/services';
import TreatmentCard from '@/components/public/TreatmentCard';
import { ChevronRight } from 'lucide-react';
import {
  DEFAULT_LOCALE,
  getDictionary,
  getLanguageAlternates,
  isValidLocale,
  localizePath,
} from '@/i18n';
import {
  resolveLocalizedCategory,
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
  const rawCategory = await categoryService.getBySlug(slug);

  if (!rawCategory) {
    return {
      title: dict.categoryDetail.notFoundTitle,
      description: dict.categoryDetail.notFoundDesc,
    };
  }

  const category = resolveLocalizedCategory(rawCategory, locale, dict);
  const title =
    category.seo?.metaTitle ||
    `${category.title} ${dict.categoryDetail.treatmentsMetaSuffix}`;
  const description = category.seo?.metaDescription || category.description;
  const alternates = getLanguageAlternates(
    `/kategori/${category.slug}`,
    locale,
    SITE_URL
  );

  const canonicalUrl = category.seo?.canonicalUrl?.trim() || alternates.canonical;

  return {
    ...buildPageMetadata({ title, description, locale, dict, url: canonicalUrl }),
    keywords: category.seo?.focusKeywords?.join(', '),
    alternates: {
      canonical: canonicalUrl,
      languages: alternates.languages,
    },
  };
}

export default async function CategoryDetailPage({ params }: PageProps) {
  const { locale: rawLocale, slug } = await params;
  const locale = isValidLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;
  const dict = getDictionary(locale);

  const [rawCategory, rawTreatments] = await Promise.all([
    categoryService.getBySlug(slug),
    treatmentService.getAll(slug),
  ]);

  if (!rawCategory) {
    notFound();
  }

  const category = resolveLocalizedCategory(rawCategory, locale, dict);
  const sortedTreatments = rawTreatments
    .map((t) => resolveLocalizedTreatment(t, locale))
    .sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));

  return (
    <div className="bg-clinic-canvas min-h-screen py-8 sm:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10 sm:space-y-12">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 text-xs text-espresso-800/65 font-medium"
        >
          <Link
            href={localizePath('/', locale)}
            className="hover:text-bronze-700 transition"
          >
            {dict.categoryDetail.home}
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-bronze-400 rtl:rotate-180" />
          <span className="text-espresso-900 font-semibold">
            {category.title}
          </span>
        </nav>

        {/* Centered Category Heading */}
        <div className="text-center max-w-3xl mx-auto space-y-3.5">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-peach-50 border border-peach-200 text-espresso-800 text-xs font-bold shadow-sm">
            <span>{dict.categoryDetail.badge}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-sans font-extrabold tracking-tight text-espresso-900 leading-tight">
            {category.title} {dict.categoryDetail.titleSuffix}
          </h1>
          <div className="w-14 h-1 bg-bronze-600 rounded-full mx-auto" />
          <p className="text-espresso-800/80 text-xs sm:text-base leading-relaxed pt-1">
            {category.description}
          </p>
        </div>

        {/* 4-Column Visual Treatments Grid (sr-only h2 keeps h1 → h2 → h3 order for the cards) */}
        <h2 className="sr-only">
          {category.title} {dict.categoryDetail.treatmentsMetaSuffix}
        </h2>
        {sortedTreatments.length === 0 ? (
          <div className="bg-white p-12 text-center rounded-3xl border border-bronze-200/80 text-sm text-espresso-800/70">
            {dict.categoryDetail.emptyState}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5 sm:gap-6">
            {sortedTreatments.map((t) => (
              <TreatmentCard key={t.id} treatment={t} locale={locale} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
