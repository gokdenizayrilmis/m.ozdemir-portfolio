import { MetadataRoute } from 'next';
import { treatmentService, categoryService, blogService } from '@/services';
import { LOCALES, getLanguageAlternates, localizePath } from '@/i18n/config';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = (
    process.env.NEXT_PUBLIC_SITE_URL || 'https://drmustafaozdemir.com'
  ).replace(/\/$/, '');

  const [treatments, categories, blogs] = await Promise.all([
    treatmentService.getAll(),
    categoryService.getAll(),
    blogService.getAll(),
  ]);

  const buildLocalizedEntries = (
    cleanPath: string,
    lastModified: Date,
    changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'],
    priority: number
  ): MetadataRoute.Sitemap => {
    const alternates = getLanguageAlternates(cleanPath, 'tr', baseUrl);
    return LOCALES.map((locale) => {
      const localized = localizePath(cleanPath, locale);
      return {
        url: localized === '/' ? baseUrl : `${baseUrl}${localized}`,
        lastModified,
        changeFrequency,
        priority,
        alternates: {
          languages: alternates.languages,
        },
      };
    });
  };

  const staticRoutes: MetadataRoute.Sitemap = [
    ...buildLocalizedEntries('/', new Date(), 'weekly', 1.0),
    ...buildLocalizedEntries('/blog', new Date(), 'weekly', 0.8),
    ...buildLocalizedEntries('/kvkk', new Date(), 'yearly', 0.3),
    ...buildLocalizedEntries('/cerez-politikasi', new Date(), 'yearly', 0.3),
  ];

  const categoryRoutes: MetadataRoute.Sitemap = categories.flatMap((c) =>
    buildLocalizedEntries(
      `/kategori/${c.slug}`,
      c.updatedAt ? new Date(c.updatedAt) : new Date(),
      'weekly',
      0.8
    )
  );

  const treatmentRoutes: MetadataRoute.Sitemap = treatments.flatMap((t) =>
    buildLocalizedEntries(
      `/${t.slug}`,
      t.updatedAt ? new Date(t.updatedAt) : new Date(),
      'weekly',
      0.95
    )
  );

  const blogRoutes: MetadataRoute.Sitemap = blogs.flatMap((b) =>
    buildLocalizedEntries(
      `/blog/${b.slug}`,
      b.updatedAt ? new Date(b.updatedAt) : new Date(b.publishedAt),
      'monthly',
      0.7
    )
  );

  return [
    ...staticRoutes,
    ...categoryRoutes,
    ...treatmentRoutes,
    ...blogRoutes,
  ];
}
