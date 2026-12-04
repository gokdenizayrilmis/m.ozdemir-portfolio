import type {
  BlogPost,
  Category,
  SeoMetadata,
  SiteSettings,
  Treatment,
} from '@/types';
import type { Dictionary, Locale } from '@/i18n';

/**
 * SEO for a non-TR page. A CMS `canonicalUrl` is written for the TR page; inheriting it
 * would canonicalize /en and /ar to the Turkish URL and drop them from the index. So a
 * translated page only uses its own translation's canonical (otherwise its own URL).
 */
function mergeLocalizedSeo(
  base: SeoMetadata,
  trnSeo?: Partial<SeoMetadata> | null
): SeoMetadata {
  const merged: SeoMetadata =
    trnSeo && (trnSeo.metaTitle || trnSeo.metaDescription)
      ? {
          ...base,
          metaTitle: trnSeo.metaTitle?.trim() || base.metaTitle,
          metaDescription:
            trnSeo.metaDescription?.trim() || base.metaDescription,
          focusKeywords: trnSeo.focusKeywords?.length
            ? trnSeo.focusKeywords
            : base.focusKeywords,
        }
      : { ...base };

  return { ...merged, canonicalUrl: trnSeo?.canonicalUrl?.trim() || undefined };
}

export function resolveLocalizedCategory(
  category: Category,
  locale: Locale,
  dict: Dictionary
): Category {
  if (locale === 'tr') return category;

  const trn = category.translations?.[locale];
  const fallback = dict.treatmentsShowcase.categoryFallbacks[category.slug];

  return {
    ...category,
    title: trn?.title?.trim() || fallback?.title || category.title,
    description:
      trn?.description?.trim() || fallback?.description || category.description,
    seo: mergeLocalizedSeo(category.seo, trn?.seo),
  };
}

export function resolveLocalizedTreatment(
  treatment: Treatment,
  locale: Locale
): Treatment {
  if (locale === 'tr') return treatment;

  const trn = treatment.translations?.[locale];
  if (!trn) return { ...treatment, seo: mergeLocalizedSeo(treatment.seo) };

  return {
    ...treatment,
    title: trn.title?.trim() || treatment.title,
    summary: trn.summary?.trim() || treatment.summary,
    htmlContent: trn.htmlContent?.trim() || treatment.htmlContent,
    faqs: trn.faqs && trn.faqs.length > 0 ? trn.faqs : treatment.faqs,
    seo: mergeLocalizedSeo(treatment.seo, trn.seo),
  };
}

export function resolveLocalizedBlog(
  blog: BlogPost,
  locale: Locale
): BlogPost {
  if (locale === 'tr') return blog;

  const trn = blog.translations?.[locale];
  if (!trn) return { ...blog, seo: mergeLocalizedSeo(blog.seo) };

  return {
    ...blog,
    title: trn.title?.trim() || blog.title,
    summary: trn.summary?.trim() || blog.summary,
    htmlContent: trn.htmlContent?.trim() || blog.htmlContent,
    tags: trn.tags && trn.tags.length > 0 ? trn.tags : blog.tags,
    seo: mergeLocalizedSeo(blog.seo, trn.seo),
  };
}

export function resolveLocalizedSettings(
  settings: SiteSettings | null,
  locale: Locale,
  dict: Dictionary
): SiteSettings | null {
  if (!settings || locale === 'tr') return settings;

  const trn = settings.translations?.[locale];

  return {
    ...settings,
    clinicName: trn?.clinicName?.trim() || settings.clinicName,
    workingHours:
      trn?.workingHours?.trim() || dict.footer.defaultWorkingHours,
    legalNotice:
      trn?.legalNotice?.trim() || dict.footer.defaultLegalNotice,
  };
}
