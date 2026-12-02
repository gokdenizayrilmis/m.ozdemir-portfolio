import { Metadata } from 'next';
import { buildPageMetadata } from '@/utils/seo';
import Link from 'next/link';
import { SITE_URL } from '@/constants/api-endpoints';
import { blogService } from '@/services';
import BlogListSection from '@/components/public/BlogListSection';
import { BookOpen, ChevronRight } from 'lucide-react';
import {
  DEFAULT_LOCALE,
  getDictionary,
  getLanguageAlternates,
  isValidLocale,
  localizePath,
} from '@/i18n';
import { resolveLocalizedBlog } from '@/i18n/localize-entities';

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale = isValidLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;
  const dict = getDictionary(locale);

  const alternates = getLanguageAlternates('/blog', locale, SITE_URL);

  return {
    ...buildPageMetadata({
      title: dict.blog.metaTitle,
      description: dict.blog.metaDesc,
      locale,
      dict,
      url: alternates.canonical,
    }),
    alternates,
  };
}

export default async function BlogIndexPage({ params }: PageProps) {
  const { locale: rawLocale } = await params;
  const locale = isValidLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;
  const dict = getDictionary(locale);

  const rawBlogs = await blogService.getAll();
  const blogs = rawBlogs.map((b) => resolveLocalizedBlog(b, locale));

  return (
    <div className="bg-clinic-canvas min-h-screen py-8 sm:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10 sm:space-y-12">
        {/* Top Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 text-xs text-espresso-800/65 font-medium"
        >
          <Link
            href={localizePath('/', locale)}
            className="hover:text-bronze-700 transition"
          >
            {dict.blog.home}
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-bronze-400 shrink-0 rtl:rotate-180" />
          <span className="text-espresso-900 font-semibold">
            {dict.blog.articlesBreadcrumb}
          </span>
        </nav>

        {/* Centered Clinical Heading */}
        <div className="text-center max-w-3xl mx-auto space-y-3.5">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-peach-50 border border-peach-200 text-espresso-800 text-xs font-bold shadow-sm">
            <BookOpen className="w-3.5 h-3.5 text-bronze-700 shrink-0" />
            <span>{dict.blog.badge}</span>
          </div>

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-sans font-extrabold tracking-tight text-espresso-900 leading-tight">
            {dict.blog.pageTitle}
          </h1>

          <div className="w-14 h-1 bg-bronze-600 rounded-full mx-auto" />

          <p className="text-espresso-800/80 text-xs sm:text-base leading-relaxed pt-1">
            {dict.blog.pageSubtitle}
          </p>
        </div>

        <BlogListSection blogs={blogs} locale={locale} />
      </div>
    </div>
  );
}
