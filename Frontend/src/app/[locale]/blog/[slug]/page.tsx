import Image from '@/components/public/MediaImage';
import { Metadata } from 'next';
import { buildPageMetadata } from '@/utils/seo';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { SITE_URL } from '@/constants/api-endpoints';
import { blogService, settingsService } from '@/services';
import JsonLdSchema from '@/components/public/JsonLdSchema';
import ContactActionButtons from '@/components/public/ContactActionButtons';
import BlogMobileArticleMenu from '@/components/public/BlogMobileArticleMenu';
import { estimateReadingMinutes, resolveMediaUrl } from '@/utils/cn';
import { formatLocalizedDate, getEffectiveUpdatedAt } from '@/utils/date';
import {
  DEFAULT_LOCALE,
  getDictionary,
  getLanguageAlternates,
  isValidLocale,
  localizePath,
} from '@/i18n';
import {
  resolveLocalizedBlog,
  resolveLocalizedSettings,
} from '@/i18n/localize-entities';
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  ChevronRight,
  Clock,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { sanitizeHtml } from '@/utils/sanitize-html';

interface PageProps {
  params: Promise<{ locale: string; slug: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale: rawLocale, slug } = await params;
  const locale = isValidLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;
  const dict = getDictionary(locale);
  const rawBlog = await blogService.getBySlug(slug);

  if (!rawBlog) {
    return {
      title: dict.blog.notFoundTitle,
      description: dict.blog.notFoundDesc,
    };
  }

  const blog = resolveLocalizedBlog(rawBlog, locale);
  const title = blog.seo?.metaTitle || blog.title;
  const description = blog.seo?.metaDescription || blog.summary;
  const alternates = getLanguageAlternates(
    `/blog/${blog.slug}`,
    locale,
    SITE_URL
  );
  const canonicalUrl = blog.seo?.canonicalUrl?.trim() || alternates.canonical;
  const ogImage = resolveMediaUrl(blog.seo?.ogImageUrl || blog.coverImageUrl);

  const base = buildPageMetadata({
    title,
    description,
    locale,
    dict,
    url: canonicalUrl,
    type: 'article',
    image: ogImage,
    imageAlt: blog.title,
  });

  return {
    ...base,
    keywords: blog.seo?.focusKeywords?.join(', '),
    alternates: {
      canonical: canonicalUrl,
      languages: alternates.languages,
    },
    robots: {
      index: !blog.seo?.noIndex,
      follow: !blog.seo?.noIndex,
    },
    openGraph: {
      ...base.openGraph,
      type: 'article',
      publishedTime: blog.publishedAt,
    },
  };
}

export default async function BlogDetailPage({ params }: PageProps) {
  const { locale: rawLocale, slug } = await params;
  const locale = isValidLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;
  const dict = getDictionary(locale);

  const [rawBlog, rawSettings, rawAllBlogs] = await Promise.all([
    blogService.getBySlug(slug),
    settingsService.getSettings(),
    blogService.getAll(),
  ]);

  if (!rawBlog) {
    notFound();
  }

  const blog = resolveLocalizedBlog(rawBlog, locale);
  const settings = resolveLocalizedSettings(rawSettings, locale, dict);
  const allBlogs = rawAllBlogs.map((b) => resolveLocalizedBlog(b, locale));

  const phone = settings?.phoneNumbers?.[0] || '+90 552 265 64 36';
  const whatsappNumber = settings?.whatsAppNumber || '905522656436';
  const whatsappMessage = dict.buttons.whatsappArticleMsg.replace(
    '{title}',
    blog.title
  );

  const imageUrl = resolveMediaUrl(
    blog.coverImageUrl,
    '/corporate/doctor-treatment-showcase.jpg'
  );
  const formattedPublishedAt =
    formatLocalizedDate(blog.publishedAt, locale) ||
    new Date(blog.publishedAt).toLocaleDateString(
      locale === 'ar' ? 'ar-SA' : locale === 'en' ? 'en-US' : 'tr-TR',
      {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      }
    );
  const lastUpdatedDate = getEffectiveUpdatedAt(
    rawBlog.createdAt,
    rawBlog.updatedAt,
    rawBlog.publishedAt
  );
  const formattedLastUpdated = formatLocalizedDate(lastUpdatedDate, locale);
  const readingMinutes = estimateReadingMinutes(blog.htmlContent);
  const primaryTag =
    blog.tags?.[0]?.trim() ||
    dict.nav.branches.dermatoloji;

  return (
    <div className="bg-clinic-canvas min-h-screen py-8 sm:py-10">
      <JsonLdSchema
        type="Blog"
        blog={blog}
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
            {dict.blog.home}
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-bronze-400 shrink-0 rtl:rotate-180" />
          <Link
            href={localizePath('/blog', locale)}
            className="hover:text-bronze-700 transition"
          >
            {dict.blog.articlesBreadcrumb}
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-bronze-400 shrink-0 rtl:rotate-180" />
          <span className="text-espresso-900 font-semibold truncate">
            {blog.title}
          </span>
        </nav>

        {/* Mobile Collapsible Article Switcher */}
        <BlogMobileArticleMenu
          blogs={allBlogs}
          activeSlug={blog.slug}
          locale={locale}
          menuTitle={`${dict.blog.mobileOtherArticles} (${allBlogs.length})`}
        />

        {/* Unified 2-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* 2. LEFT COLUMN */}
          <aside className="hidden lg:block lg:col-span-4 lg:sticky lg:top-28 space-y-6">
            <div className="bg-white rounded-3xl border border-bronze-200/80 shadow-sm overflow-hidden">
              <div className="px-6 py-4 bg-gradient-to-r from-peach-50/90 via-clinic-canvas to-peach-50/50 border-b border-bronze-200/70 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-bronze-600/10 border border-bronze-300/60 flex items-center justify-center text-bronze-700 shrink-0">
                    <BookOpen className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <span className="block text-[11px] font-bold uppercase tracking-wider text-bronze-700">
                      {dict.blog.guideEyebrow}
                    </span>
                    <h2 className="text-base font-sans font-extrabold text-espresso-900 truncate">
                      {dict.blog.sidebarTitle}
                    </h2>
                  </div>
                </div>
                <span className="shrink-0 px-2.5 py-1 rounded-full bg-white border border-bronze-200 text-[11px] font-bold text-bronze-800">
                  {allBlogs.length} {dict.blog.articleCountSuffix}
                </span>
              </div>

              <nav
                aria-label={dict.blog.sidebarTitle}
                className="max-h-[460px] overflow-y-auto divide-y divide-bronze-100/70"
              >
                {allBlogs.map((item) => {
                  const isActive = item.slug === blog.slug;
                  return (
                    <Link
                      key={item.id}
                      href={localizePath(`/blog/${item.slug}`, locale)}
                      aria-current={isActive ? 'page' : undefined}
                      className={`group flex items-center justify-between gap-3 px-5 py-3.5 text-xs sm:text-[13.5px] transition-all ${
                        isActive
                          ? 'border-s-4 border-s-bronze-600 bg-peach-50/90 font-bold text-espresso-900'
                          : 'border-s-4 border-s-transparent text-espresso-800/80 hover:bg-peach-50/40 hover:text-espresso-900 font-medium'
                      }`}
                    >
                      <span className="leading-snug line-clamp-2">
                        {item.title}
                      </span>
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

              <div className="px-5 py-3 bg-clinic-canvas/60 border-t border-bronze-100">
                <Link
                  href={localizePath('/blog', locale)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-bronze-700 hover:text-espresso-900 transition"
                >
                  <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
                  <span>{dict.blog.viewAllArticles}</span>
                </Link>
              </div>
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
                <strong>{blog.title}</strong>{' '}
                {dict.blog.appointmentCardDescSuffix}
              </p>

              <ContactActionButtons
                phone={phone}
                whatsappNumber={whatsappNumber}
                whatsappMessage={whatsappMessage}
                callLabel={dict.buttons.callClinic}
                whatsappLabel={dict.buttons.whatsappReach}
                layout="stack"
              />
            </div>
          </aside>

          {/* 3. RIGHT COLUMN */}
          <div className="lg:col-span-8 space-y-6">
            <article className="bg-white rounded-3xl border border-stone-200/80 shadow-sm overflow-hidden">
              <div className="p-6 sm:p-8 pb-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <span className="inline-block px-3.5 py-1 rounded-full bg-peach-50 text-bronze-800 border border-peach-200/80 text-xs font-bold uppercase tracking-wider">
                    {primaryTag} • {blog.author || 'Prof. Dr. Mustafa Özdemir'}
                  </span>

                  <div className="flex items-center gap-3 text-xs text-espresso-800/65 font-medium">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-bronze-500" />
                      <span>{formattedPublishedAt}</span>
                    </span>
                    <span>•</span>
                    <span className="inline-flex items-center gap-1.5 text-bronze-700 font-semibold">
                      <Clock className="w-3.5 h-3.5" />
                      <span>
                        {readingMinutes} {dict.blog.readingTimeLong}
                      </span>
                    </span>
                  </div>
                </div>

                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-sans font-extrabold tracking-tight text-espresso-900 leading-tight">
                  {blog.title}
                </h1>

                {blog.summary && (
                  <p className="text-sm sm:text-base text-espresso-800/80 leading-relaxed">
                    {blog.summary}
                  </p>
                )}
              </div>

              {imageUrl && (
                <div className="px-6 sm:px-8">
                  <Image
                    src={imageUrl}
                    alt={blog.title}
                    width={1200}
                    height={675}
                    priority
                    sizes="(min-width: 1024px) 760px, 100vw"
                    className="aspect-[16/9] max-h-[380px] w-full object-cover rounded-2xl border border-stone-200/60 shadow-sm"
                  />
                </div>
              )}

              <div className="p-6 sm:p-8 pt-6 prose-medical">
                <div
                  dangerouslySetInnerHTML={{ __html: sanitizeHtml(blog.htmlContent) }}
                />
              </div>

              {blog.tags && blog.tags.length > 0 && (
                <div className="px-6 sm:px-8 pb-6 pt-4 border-t border-stone-100 flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold text-espresso-800/65">
                    {dict.blog.tagsLabel}
                  </span>
                  {blog.tags.map((t, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1 text-xs rounded-full bg-peach-50 border border-peach-200/80 text-bronze-800 font-semibold"
                    >
                      #{t}
                    </span>
                  ))}
                </div>
              )}
            </article>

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

            <div className="lg:hidden bg-white rounded-3xl p-6 border border-bronze-200/80 shadow-sm space-y-4">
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
                <strong>{blog.title}</strong>{' '}
                {dict.blog.appointmentCardDescSuffix}
              </p>

              <ContactActionButtons
                phone={phone}
                whatsappNumber={whatsappNumber}
                whatsappMessage={whatsappMessage}
                callLabel={dict.buttons.callClinic}
                whatsappLabel={dict.buttons.whatsappReach}
                layout="stack"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
