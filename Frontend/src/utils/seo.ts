import type { Metadata } from 'next';
import { LOCALES, LOCALE_META, type Locale } from '@/i18n/config';
import type { Dictionary } from '@/i18n';

export const SITE_NAME = 'Prof. Dr. Mustafa Özdemir Kliniği';

// A title segment that starts with the doctor's name (TR/EN or AR spelling).
const BRAND_START =
  /^(?:prof\.?\s*dr\.?\s*)?mustafa\s+özdemir|^(?:أ\.د\.\s*)?مصطفى\s+أوزدمير/iu;
const TRAILING_SEGMENT = /\s+[|–—-]\s+([^|–—]+)$/u;
const LEADING_SEGMENT = /^([^|–—]+?)\s+[|–—-]\s+/u;

/**
 * Removes a leading/trailing "| Prof. Dr. Mustafa Özdemir" segment.
 * CMS meta titles and dictionary titles often already contain the brand,
 * and the layout's title template appends it again ("… | Brand | Brand").
 */
export function stripBrand(title: string): string {
  const original = title.trim();
  let t = original;
  let m: RegExpMatchArray | null;
  while ((m = t.match(TRAILING_SEGMENT)) && BRAND_START.test(m[1].trim())) {
    t = t.slice(0, m.index).trim();
  }
  while ((m = t.match(LEADING_SEGMENT)) && BRAND_START.test(m[1].trim())) {
    t = t.slice(m[0].length).trim();
  }
  return t || original;
}

interface PageMetadataInput {
  title: string;
  description?: string;
  locale: Locale;
  dict: Dictionary;
  url: string;
  type?: 'website' | 'article';
  image?: string | null;
  imageAlt?: string;
}

/**
 * Title (brand appended once by the template) plus OpenGraph and Twitter
 * tags that match it, so every public page is shareable with correct locale.
 */
export function buildPageMetadata({
  title,
  description,
  locale,
  dict,
  url,
  type = 'website',
  image,
  imageAlt,
}: PageMetadataInput): Pick<Metadata, 'title' | 'description' | 'openGraph' | 'twitter'> {
  const core = stripBrand(title);
  const fullTitle = dict.meta.titleTemplate.replace('%s', core);
  const images = image ? [{ url: image, alt: imageAlt || core }] : undefined;

  return {
    title: core,
    description,
    openGraph: {
      title: fullTitle,
      description,
      url,
      siteName: SITE_NAME,
      locale: LOCALE_META[locale].ogLocale,
      alternateLocale: LOCALES.filter((l) => l !== locale).map(
        (l) => LOCALE_META[l].ogLocale
      ),
      type,
      images,
    },
    twitter: {
      card: image ? 'summary_large_image' : 'summary',
      title: fullTitle,
      description,
      images: image ? [image] : undefined,
    },
  };
}
