import {
  categoryService,
  treatmentService,
  settingsService,
} from '@/services';
import HeroShowcase from '@/components/public/HeroShowcase';
import TreatmentsShowcase from '@/components/public/TreatmentsShowcase';
import DoctorAboutSection from '@/components/public/DoctorAboutSection';
import ClinicHighlightsSection from '@/components/public/ClinicHighlightsSection';
import ClinicGallerySection from '@/components/public/ClinicGallerySection';
import HealthTourismSection from '@/components/public/HealthTourismSection';
import ContactSection from '@/components/public/ContactSection';
import { DEFAULT_LOCALE, getDictionary, isValidLocale } from '@/i18n';
import {
  resolveLocalizedCategory,
  resolveLocalizedSettings,
  resolveLocalizedTreatment,
} from '@/i18n/localize-entities';

interface HomePageProps {
  params: Promise<{ locale: string }>;
}

export default async function HomePage({ params }: HomePageProps) {
  const { locale: rawLocale } = await params;
  const locale = isValidLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;
  const dict = getDictionary(locale);

  const [rawCategories, rawTreatments, rawSettings] = await Promise.all([
    categoryService.getAll(),
    treatmentService.getAll(),
    settingsService.getSettings(),
  ]);

  const categories = rawCategories.map((c) =>
    resolveLocalizedCategory(c, locale, dict)
  );
  const treatments = rawTreatments.map((t) =>
    resolveLocalizedTreatment(t, locale)
  );
  const settings = resolveLocalizedSettings(rawSettings, locale, dict);

  return (
    <div className="space-y-16 sm:space-y-24 pb-16">
      {/* 1. Hero */}
      <HeroShowcase settings={settings} locale={locale} />

      {/* 2. Treatments Showcase */}
      <TreatmentsShowcase
        categories={categories}
        treatments={treatments}
        locale={locale}
      />

      {/* 3. Doctor Biography & Stats */}
      <DoctorAboutSection locale={locale} />

      {/* 4. Clinic Highlights */}
      <ClinicHighlightsSection settings={settings} locale={locale} />

      {/* 5. Clinic Gallery Bento & Video */}
      <ClinicGallerySection locale={locale} />

      {/* 6. International Health Tourism */}
      <HealthTourismSection locale={locale} />

      {/* 7. Contact & Map */}
      <ContactSection settings={settings} locale={locale} />
    </div>
  );
}
