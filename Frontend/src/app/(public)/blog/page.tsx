import { Metadata } from 'next';
import Link from 'next/link';
import { SITE_URL } from '@/constants/api-endpoints';
import { blogService } from '@/services';
import BlogListSection from '@/components/public/BlogListSection';
import { BookOpen, ChevronRight } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Dermatoloji Blog & Makaleler | Prof. Dr. Mustafa Özdemir',
  description:
    'Prof. Dr. Mustafa Özdemir tarafından kaleme alınan güncel dermatoloji makaleleri, leke tedavileri, ben takibi, akne ve cilt sağlığı rehberi.',
  alternates: {
    canonical: `${SITE_URL}/blog`,
  },
};

export default async function BlogIndexPage() {
  const blogs = await blogService.getAll();

  return (
    <div className="bg-clinic-canvas min-h-screen py-8 sm:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10 sm:space-y-12">
        {/* Top Breadcrumb (Matching Category & Treatment Pages) */}
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2 text-xs text-espresso-800/65 font-medium"
        >
          <Link href="/" className="hover:text-bronze-700 transition">
            Ana Sayfa
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-bronze-400 shrink-0" />
          <span className="text-espresso-900 font-semibold">Makaleler</span>
        </nav>

        {/* Centered Clinical Heading (Matching CategoryDetailPage Typography) */}
        <div className="text-center max-w-3xl mx-auto space-y-3.5">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-peach-50 border border-peach-200 text-espresso-800 text-xs font-bold shadow-sm">
            <BookOpen className="w-3.5 h-3.5 text-bronze-700 shrink-0" />
            <span>Bilimsel Dermatoloji Yazıları</span>
          </div>

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-sans font-extrabold tracking-tight text-espresso-900 leading-tight">
            Sağlık Rehberi &amp; Dermatoloji Makaleleri
          </h1>

          <div className="w-14 h-1 bg-bronze-600 rounded-full mx-auto" />

          <p className="text-espresso-800/80 text-xs sm:text-base leading-relaxed pt-1">
            Dermatoloji Uzmanı Prof. Dr. Mustafa Özdemir tarafından hazırlanan;
            deri hastalıkları, lazer uygulamaları, ben taraması ve cilt sağlığı
            üzerine kanıta dayalı bilgilendirici rehberler.
          </p>
        </div>

        {/* Interactive Filter + Visual Article Cards */}
        <BlogListSection blogs={blogs} />
      </div>
    </div>
  );
}
