import Image from '@/components/public/MediaImage';
import Link from 'next/link';
import { BlogPost } from '@/types';
import { estimateReadingMinutes, resolveMediaUrl } from '@/utils/cn';
import { formatLocalizedDate, getEffectiveUpdatedAt } from '@/utils/date';
import {
  DEFAULT_LOCALE,
  getDictionary,
  localizePath,
  type Locale,
} from '@/i18n';
import { ArrowRight, Calendar, Clock, User } from 'lucide-react';

interface BlogListSectionProps {
  blogs: BlogPost[];
  locale?: Locale;
}

export default function BlogListSection({
  blogs,
  locale = DEFAULT_LOCALE,
}: BlogListSectionProps) {
  const dict = getDictionary(locale);

  if (blogs.length === 0) {
    return (
      <div className="bg-white p-12 text-center rounded-3xl border border-bronze-200/80 text-sm text-espresso-800/70">
        {dict.blog.emptyState}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7">
      {blogs.map((b, index) => {
        const coverUrl = resolveMediaUrl(
          b.coverImageUrl,
          '/corporate/doctor-treatment-showcase.jpg'
        );
        const effectiveDate = getEffectiveUpdatedAt(
          b.createdAt,
          b.updatedAt,
          b.publishedAt
        );
        const formattedDate =
          formatLocalizedDate(effectiveDate, locale) ||
          new Date(b.publishedAt).toLocaleDateString(
            locale === 'ar' ? 'ar-SA' : locale === 'en' ? 'en-US' : 'tr-TR',
            {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            }
          );
        const readingMinutes = estimateReadingMinutes(b.htmlContent);
        const primaryTag = b.tags?.[0]?.trim();

        return (
          <article
            key={b.id}
            className="group relative h-full bg-white rounded-3xl p-3.5 sm:p-4 border border-bronze-200/80 shadow-sm hover:shadow-xl hover:shadow-bronze-900/10 hover:border-bronze-400/90 hover:-translate-y-1 focus-within:ring-2 focus-within:ring-bronze-500 transition-all duration-300 flex flex-col"
          >
            {/* 1. Media Region */}
            <Image
              src={coverUrl}
              alt={b.title}
              width={640}
              height={400}
              sizes="(min-width: 1024px) 400px, (min-width: 640px) 45vw, 92vw"
              priority={index === 0}
              className="aspect-[16/10] w-full object-cover rounded-2xl border border-bronze-100/80 bg-peach-50"
            />

            {/* 2. Header Region */}
            <header className="pt-4 px-2 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-espresso-800/65 font-medium">
                <div className="flex items-center gap-2">
                  {primaryTag && (
                    <span className="px-2.5 py-0.5 rounded-full bg-peach-50 border border-peach-200/80 text-bronze-800 font-bold">
                      {primaryTag}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1 text-espresso-800/65">
                    <Calendar className="w-3 h-3 text-bronze-500" />
                    <span>{formattedDate}</span>
                  </span>
                </div>

                <span className="inline-flex items-center gap-1 text-bronze-700 font-semibold">
                  <Clock className="w-3 h-3" />
                  <span>
                    {readingMinutes} {dict.blog.readingTimeShort}
                  </span>
                </span>
              </div>

              <h2 className="text-base sm:text-[17px] font-sans font-bold tracking-tight text-espresso-900 group-hover:text-bronze-700 transition-colors leading-snug line-clamp-2">
                <Link
                  href={localizePath(`/blog/${b.slug}`, locale)}
                  className="focus:outline-none after:content-[''] after:absolute after:inset-0 after:rounded-3xl"
                >
                  {b.title}
                </Link>
              </h2>
            </header>

            {/* 3. Content Region */}
            <p className="mt-2 px-2 text-xs sm:text-[13px] text-espresso-800/75 leading-relaxed line-clamp-3 flex-1">
              {b.summary}
            </p>

            {/* 4. Footer Region */}
            <footer className="mt-4 pt-3.5 px-2 pb-1 border-t border-bronze-100/90 flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-espresso-800/80 truncate">
                <User className="w-3.5 h-3.5 text-bronze-600 shrink-0" />
                <span className="truncate">
                  {b.author || 'Prof. Dr. Mustafa Özdemir'}
                </span>
              </span>

              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-bronze-700 group-hover:text-espresso-900 transition-colors shrink-0">
                <span>{dict.blog.readArticle}</span>
                <span className="w-6 h-6 rounded-full bg-peach-50 text-bronze-600 group-hover:bg-bronze-600 group-hover:text-white flex items-center justify-center transition-colors">
                  <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
                </span>
              </span>
            </footer>
          </article>
        );
      })}
    </div>
  );
}
