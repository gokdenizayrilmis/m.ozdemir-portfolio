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

export default async function HomePage() {
  const [categories, treatments, settings] = await Promise.all([
    categoryService.getAll(),
    treatmentService.getAll(),
    settingsService.getSettings(),
  ]);

  return (
    <div className="space-y-16 sm:space-y-24 pb-16">
      {/* 1. Açılış Sayfası: Tam Ekran Klinik Görseli & Hoş Geldiniz Alanı */}
      <HeroShowcase settings={settings} />

      {/* 2. Tek Bölümde Sekmeli Uzmanlık Branşları & Tüm Klinik Tedaviler Vitrini */}
      <TreatmentsShowcase categories={categories} treatments={treatments} />

      {/* 3. Hakkımda Alanı — Akademik Kariyer & Uzmanlık */}
      <DoctorAboutSection />

      {/* 4. Klinik Süreç & Tanışma Alanı — 6 Madde + Merkez Görsel */}
      <ClinicHighlightsSection settings={settings} />

      {/* 5. Klinik Atmosferi & Teknoloji Galerisi — Mimari Bento & Video */}
      <ClinicGallerySection />

      {/* 6. Uluslararası Sağlık Turizmi — Yetki Belgesi & Health Türkiye Profili */}
      <HealthTourismSection />

      {/* 7. İletişim & Konum — Adres, Bilgiler ve Klinik Haritası */}
      <ContactSection settings={settings} />
    </div>
  );
}
