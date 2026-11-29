import type {
  BlogPost,
  Category,
  SiteSettings,
  Treatment,
} from '@/types';
import type { Dictionary, Locale } from '@/i18n';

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
    seo:
      trn?.seo && (trn.seo.metaTitle || trn.seo.metaDescription)
        ? {
            ...category.seo,
            metaTitle: trn.seo.metaTitle?.trim() || category.seo.metaTitle,
            metaDescription:
              trn.seo.metaDescription?.trim() || category.seo.metaDescription,
            focusKeywords:
              trn.seo.focusKeywords?.length
                ? trn.seo.focusKeywords
                : category.seo.focusKeywords,
          }
        : category.seo,
  };
}

export function resolveLocalizedTreatment(
  treatment: Treatment,
  locale: Locale
): Treatment {
  if (locale === 'tr') return treatment;

  const trn = treatment.translations?.[locale];
  if (!trn) return treatment;

  return {
    ...treatment,
    title: trn.title?.trim() || treatment.title,
    summary: trn.summary?.trim() || treatment.summary,
    htmlContent: trn.htmlContent?.trim() || treatment.htmlContent,
    faqs: trn.faqs && trn.faqs.length > 0 ? trn.faqs : treatment.faqs,
    seo:
      trn.seo && (trn.seo.metaTitle || trn.seo.metaDescription)
        ? {
            ...treatment.seo,
            metaTitle: trn.seo.metaTitle?.trim() || treatment.seo.metaTitle,
            metaDescription:
              trn.seo.metaDescription?.trim() || treatment.seo.metaDescription,
            focusKeywords:
              trn.seo.focusKeywords?.length
                ? trn.seo.focusKeywords
                : treatment.seo.focusKeywords,
          }
        : treatment.seo,
  };
}

export function resolveLocalizedBlog(
  blog: BlogPost,
  locale: Locale
): BlogPost {
  if (locale === 'tr') return blog;

  const trn = blog.translations?.[locale];
  if (!trn) return blog;

  return {
    ...blog,
    title: trn.title?.trim() || blog.title,
    summary: trn.summary?.trim() || blog.summary,
    htmlContent: trn.htmlContent?.trim() || blog.htmlContent,
    tags: trn.tags && trn.tags.length > 0 ? trn.tags : blog.tags,
    seo:
      trn.seo && (trn.seo.metaTitle || trn.seo.metaDescription)
        ? {
            ...blog.seo,
            metaTitle: trn.seo.metaTitle?.trim() || blog.seo.metaTitle,
            metaDescription:
              trn.seo.metaDescription?.trim() || blog.seo.metaDescription,
            focusKeywords:
              trn.seo.focusKeywords?.length
                ? trn.seo.focusKeywords
                : blog.seo.focusKeywords,
          }
        : blog.seo,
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
