import { Metadata } from 'next';
import { buildPageMetadata } from '@/utils/seo';
import { ShieldCheck } from 'lucide-react';
import { SITE_URL } from '@/constants/api-endpoints';
import {
  DEFAULT_LOCALE,
  getDictionary,
  getLanguageAlternates,
  isValidLocale,
} from '@/i18n';

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale = isValidLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;
  const dict = getDictionary(locale);

  const alternates = getLanguageAlternates('/kvkk', locale, SITE_URL);

  return {
    ...buildPageMetadata({
      title: dict.kvkk.metaTitle,
      description: dict.kvkk.metaDesc,
      locale,
      dict,
      url: alternates.canonical,
    }),
    alternates,
  };
}

export default async function KvkkPage({ params }: PageProps) {
  const { locale: rawLocale } = await params;
  const locale = isValidLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;
  const dict = getDictionary(locale);

  return (
    <div className="bg-[#FAF8F5] min-h-screen py-10 sm:py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <div className="bg-white rounded-3xl p-8 sm:p-12 border border-slate-200/80 shadow-sm space-y-8">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-6">
            <div className="p-3 bg-amber-50 text-amber-700 rounded-xl shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-sans font-extrabold tracking-tight text-slate-900">
                {dict.kvkk.pageTitle}
              </h1>
              <p className="text-xs text-slate-500 mt-1">
                {dict.kvkk.pageSubtitle}
              </p>
            </div>
          </div>

          <div className="prose-medical text-sm leading-relaxed space-y-6">
            {dict.kvkk.sections.map((section) => (
              <section key={section.heading}>
                <h2>{section.heading}</h2>
                {section.paragraphs.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
                {section.bullets && section.bullets.length > 0 && (
                  <ul>
                    {section.bullets.map((bullet, bIdx) => (
                      <li key={bIdx}>{bullet}</li>
                    ))}
                  </ul>
                )}
                {'afterBullets' in section && section.afterBullets && (
                  <p>{section.afterBullets}</p>
                )}
              </section>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
