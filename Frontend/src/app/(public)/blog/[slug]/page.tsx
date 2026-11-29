import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { SITE_URL } from '@/constants/api-endpoints';
import { blogService, settingsService } from '@/services';
import JsonLdSchema from '@/components/public/JsonLdSchema';
import ContactActionButtons from '@/components/public/ContactActionButtons';
import BlogMobileArticleMenu from '@/components/public/BlogMobileArticleMenu';
import { estimateReadingMinutes, resolveMediaUrl } from '@/utils/cn';
import { formatTurkishDate, getEffectiveUpdatedAt } from '@/utils/date';
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  ChevronRight,
  Clock,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const blog = await blogService.getBySlug(slug);

  if (!blog) {
    return {
      title: 'Makale Bulunamadı',
      description: 'Aradığınız blog yazısı bulunamadı.',
    };
  }

  const title =
    blog.seo?.metaTitle || `${blog.title} | Prof. Dr. Mustafa Özdemir`;
  const description = blog.seo?.metaDescription || blog.summary;
  const canonicalUrl =
    blog.seo?.canonicalUrl?.trim() || `${SITE_URL}/blog/${blog.slug}`;
  const ogImage = resolveMediaUrl(blog.seo?.ogImageUrl || blog.coverImageUrl);

  return {
    title,
    description,
    keywords: blog.seo?.focusKeywords?.join(', '),
    alternates: {
      canonical: canonicalUrl,
    },
    robots: {
      index: !blog.seo?.noIndex,
      follow: !blog.seo?.noIndex,
    },
    openGraph: {
      title,
      description,
      type: 'article',
      url: canonicalUrl,
      publishedTime: blog.publishedAt,
      images: ogImage ? [{ url: ogImage, alt: blog.title }] : undefined,
    },
  };
}

export default async function BlogDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const [blog, settings, allBlogs] = await Promise.all([
    blogService.getBySlug(slug),
    settingsService.getSettings(),
    blogService.getAll(),
  ]);

  if (!blog) {
    notFound();
  }

  const phone = settings?.phoneNumbers?.[0] || '+90 552 265 64 36';
  const whatsappNumber = settings?.whatsAppNumber || '905522656436';
  const whatsappMessage = `Merhaba Prof. Dr. Mustafa Özdemir Kliniği, '${blog.title}' makalesi hakkında bilgi ve randevu almak istiyorum.`;

  const imageUrl = resolveMediaUrl(
    blog.coverImageUrl,
    '/corporate/doctor-treatment-showcase.jpg'
  );
  const formattedPublishedAt =
    formatTurkishDate(blog.publishedAt) ||
    new Date(blog.publishedAt).toLocaleDateString('tr-TR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  const lastUpdatedDate = getEffectiveUpdatedAt(
    blog.createdAt,
    blog.updatedAt,
    blog.publishedAt
  );
  const formattedLastUpdated = formatTurkishDate(lastUpdatedDate);
  const readingMinutes = estimateReadingMinutes(blog.htmlContent);
  const primaryTag = blog.tags?.[0]?.trim() || 'Dermatoloji';

  return (
    <div className="bg-clinic-canvas min-h-screen py-8 sm:py-10">
      <JsonLdSchema type="Blog" blog={blog} settings={settings} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        {/* 1. Top Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-2 text-xs text-espresso-800/65 font-medium"
        >
          <Link href="/" className="hover:text-bronze-700 transition">
            Ana Sayfa
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-bronze-400 shrink-0" />
          <Link href="/blog" className="hover:text-bronze-700 transition">
            Makaleler
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-bronze-400 shrink-0" />
          <span className="text-espresso-900 font-semibold truncate">
            {blog.title}
          </span>
        </nav>

        {/* Mobile Collapsible Article Switcher (lg:hidden) */}
        <BlogMobileArticleMenu blogs={allBlogs} activeSlug={blog.slug} />

        {/* Unified 2-Column Layout Matching Treatment Detail Page */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* 2. LEFT COLUMN: Sticky Article Navigation + Contact Card */}
          <aside className="hidden lg:block lg:col-span-4 lg:sticky lg:top-28 space-y-6">
            {/* Quick Article Navigation Card */}
            <div className="bg-white rounded-3xl border border-bronze-200/80 shadow-sm overflow-hidden">
              <div className="px-6 py-4 bg-gradient-to-r from-peach-50/90 via-clinic-canvas to-peach-50/50 border-b border-bronze-200/70 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-bronze-600/10 border border-bronze-300/60 flex items-center justify-center text-bronze-700 shrink-0">
                    <BookOpen className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <span className="block text-[11px] font-bold uppercase tracking-wider text-bronze-700">
                      Dermatoloji Rehberi
                    </span>
                    <h2 className="text-base font-sans font-extrabold text-espresso-900 truncate">
                      Bilimsel Makaleler
                    </h2>
                  </div>
                </div>
                <span className="shrink-0 px-2.5 py-1 rounded-full bg-white border border-bronze-200 text-[11px] font-bold text-bronze-800">
                  {allBlogs.length} Yazı
                </span>
              </div>

              <nav
                aria-label="Dermatoloji Makaleleri"
                className="max-h-[460px] overflow-y-auto divide-y divide-bronze-100/70"
              >
                {allBlogs.map((item) => {
                  const isActive = item.slug === blog.slug;
                  return (
                    <Link
                      key={item.id}
                      href={`/blog/${item.slug}`}
                      aria-current={isActive ? 'page' : undefined}
                      className={`group flex items-center justify-between gap-3 px-5 py-3.5 text-xs sm:text-[13.5px] transition-all ${
                        isActive
                          ? 'border-l-4 border-l-bronze-600 bg-peach-50/90 font-bold text-espresso-900'
                          : 'border-l-4 border-l-transparent text-espresso-800/80 hover:bg-peach-50/40 hover:text-espresso-900 font-medium'
                      }`}
                    >
                      <span className="leading-snug line-clamp-2">
                        {item.title}
                      </span>
                      <ChevronRight
                        className={`w-4 h-4 shrink-0 transition-transform ${
                          isActive
                            ? 'text-bronze-700 translate-x-0.5'
                            : 'text-bronze-300 group-hover:text-bronze-600 group-hover:translate-x-0.5'
                        }`}
                      />
                    </Link>
                  );
                })}
              </nav>

              <div className="px-5 py-3 bg-clinic-canvas/60 border-t border-bronze-100">
                <Link
                  href="/blog"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-bronze-700 hover:text-espresso-900 transition"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Tüm Makaleleri Gör</span>
                </Link>
              </div>
            </div>

            {/* Mini Quick Contact Card */}
            <div className="bg-white rounded-3xl p-6 border border-bronze-200/80 shadow-sm space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-peach-50 border border-peach-200 flex items-center justify-center text-bronze-700 shrink-0">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-sans font-extrabold text-espresso-900">
                    Muayene &amp; Bilgi Planlaması
                  </h3>
                  <p className="text-[11px] text-espresso-800/70">
                    Prof. Dr. Mustafa Özdemir Kliniği
                  </p>
                </div>
              </div>

              <p className="text-xs text-espresso-800/80 leading-relaxed">
                <strong>{blog.title}</strong> konusu ve kişiye özel dermatolojik
                değerlendirme hakkında bilgi almak için kliniğimizle doğrudan
                iletişime geçebilirsiniz.
              </p>

              <ContactActionButtons
                phone={phone}
                whatsappNumber={whatsappNumber}
                whatsappMessage={whatsappMessage}
                callLabel="Kliniği Arayın"
                whatsappLabel="WhatsApp'tan Ulaşın"
                layout="stack"
                sourcePageSlug={`/blog/${blog.slug}`}
              />
            </div>
          </aside>

          {/* 3. RIGHT COLUMN: Unified Main Article Card + Ministry Notice */}
          <div className="lg:col-span-8 space-y-6">
            <article className="bg-white rounded-3xl border border-stone-200/80 shadow-sm overflow-hidden">
              {/* Top Header Area */}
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
                      <span>{readingMinutes} dk okuma</span>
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

              {/* Middle Article Cover Visual */}
              {imageUrl && (
                <div className="px-6 sm:px-8">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={imageUrl}
                    alt={blog.title}
                    fetchPriority="high"
                    decoding="async"
                    className="aspect-[16/9] max-h-[380px] w-full object-cover rounded-2xl border border-stone-200/60 shadow-sm"
                  />
                </div>
              )}

              {/* Detailed Medical Content */}
              <div className="p-6 sm:p-8 pt-6 prose-medical">
                <div
                  dangerouslySetInnerHTML={{ __html: blog.htmlContent }}
                />
              </div>

              {/* Tags Footer */}
              {blog.tags && blog.tags.length > 0 && (
                <div className="px-6 sm:px-8 pb-6 pt-4 border-t border-stone-100 flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold text-espresso-800/65">
                    Etiketler:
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

            {/* T.C. Ministry of Health Information Box */}
            <div className="p-5 bg-peach-50/70 border border-peach-200/80 rounded-2xl flex items-start gap-3.5 text-xs text-espresso-800/85 leading-relaxed">
              <ShieldAlert className="w-5 h-5 text-bronze-700 shrink-0 mt-0.5" />
              <div className="flex-1">
                <strong className="text-espresso-900">
                  T.C. Sağlık Bakanlığı Bilgilendirmesi:
                </strong>
                <p className="mt-1">
                  {settings?.legalNotice ||
                    'Mevzuat gereği sitemizde işlem fiyatları yer almamaktadır. Sayfadaki bilgiler genel bilgilendirme amaçlıdır; kesin tanı ve tedavi için mutlaka doktorunuza başvurunuz.'}
                </p>
                {formattedLastUpdated && lastUpdatedDate && (
                  <p className="mt-2.5 pt-2.5 border-t border-peach-200/80 text-[11px] text-espresso-800/75">
                    Son Güncellenme Tarihi:{' '}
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

            {/* Mobile Quick Contact Card */}
            <div className="lg:hidden bg-white rounded-3xl p-6 border border-bronze-200/80 shadow-sm space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-peach-50 border border-peach-200 flex items-center justify-center text-bronze-700 shrink-0">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-sans font-extrabold text-espresso-900">
                    Muayene &amp; Bilgi Planlaması
                  </h3>
                  <p className="text-[11px] text-espresso-800/70">
                    Prof. Dr. Mustafa Özdemir Kliniği
                  </p>
                </div>
              </div>

              <p className="text-xs text-espresso-800/80 leading-relaxed">
                <strong>{blog.title}</strong> konusu ve kişiye özel dermatolojik
                değerlendirme hakkında bilgi almak için kliniğimizle doğrudan
                iletişime geçebilirsiniz.
              </p>

              <ContactActionButtons
                phone={phone}
                whatsappNumber={whatsappNumber}
                whatsappMessage={whatsappMessage}
                callLabel="Kliniği Arayın"
                whatsappLabel="WhatsApp'tan Ulaşın"
                layout="stack"
                sourcePageSlug={`/blog/${blog.slug}`}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
