import Link from 'next/link';
import { Category, SiteSettings } from '@/types';
import TrackedPhoneLink from '@/components/public/TrackedPhoneLink';
import { Phone, Mail, MapPin, Clock, ShieldCheck } from 'lucide-react';
import {
  formatTurkishDate,
  getEffectiveUpdatedAt,
  parseValidDate,
} from '@/utils/date';

interface FooterProps {
  categories: Category[];
  settings: SiteSettings | null;
  lastUpdatedAt?: string | null;
}

export default function Footer({
  categories,
  settings,
  lastUpdatedAt,
}: FooterProps) {
  const currentYear = new Date().getFullYear();
  const effectiveLastUpdated =
    parseValidDate(lastUpdatedAt) ??
    getEffectiveUpdatedAt(settings?.createdAt, settings?.updatedAt);
  const formattedLastUpdated = formatTurkishDate(effectiveLastUpdated);
  const phone = settings?.phoneNumbers?.[0] || '+90 552 265 64 36';
  const secondPhone = settings?.phoneNumbers?.[1] ?? '';
  const email = settings?.email || 'mustafaozdemir@yahoo.com';
  const workingHours =
    settings?.workingHours || 'Pazartesi - Cumartesi: 09:30 - 19:00';
  const address =
    settings?.address ||
    'Ataköy 7-8-9-10. Kısım Mah. Çobançeşme E-5 Yanyol Cad. Ataköy Towers B-Blok No:146, 34158 Bakırköy/İstanbul';
  const legalNotice =
    settings?.legalNotice ||
    'Bu sitede yer alan hiç bir bilgi referans olarak kabul edilmemeli, hekim gözetimi olmaksızın bu bilgiler ışığında uygulama yapılmamalıdır. Bu site kozmetoloji ve lazer epilasyon uygulamaları hakkında genel bilgiler sunar, reklam amacı gütmez, T.C. Sağlık Bakanlığı yönergeleri ışığında medikal estetik uygulamaları ve lazer epilasyon fiyatlarını belirtmez. Lütfen her türlü uygulama için hekiminize danışınız.';

  return (
    <footer className="bg-espresso-950 text-peach-100/75 text-sm border-t border-espresso-900 pb-20 lg:pb-0">
      {/* Upper Footer */}
      <div className="max-w-7xl mx-auto px-6 py-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 xl:gap-10">
        {/* Brand Column */}
        <div className="space-y-4">
          <h3 className="text-xl font-serif font-bold text-white tracking-tight">
            Prof. Dr. Mustafa Özdemir
          </h3>
          <p className="text-xs uppercase tracking-widest text-bronze-400 font-semibold">
            Dermatoloji Uzmanı
          </p>
          <p className="text-peach-100/70 text-xs leading-relaxed">
            1995 Cerrahpaşa Tıp mezunu, 2015 Profesör. Klinik dermatoloji, lazer
            tedavileri, ben taraması ve estetik dermatolojide kanıta dayalı,
            hasta odaklı tıp yaklaşımı.
          </p>
          <div className="pt-2 flex items-center gap-2 text-xs text-peach-200/80">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            <span>T.C. Sağlık Bakanlığı Onaylı Muayenehane</span>
          </div>
        </div>

        {/* Categories Column */}
        <div className="space-y-4">
          <h4 className="text-white font-semibold text-sm tracking-wide uppercase">
            Tedavi Alanları
          </h4>
          <ul className="space-y-2 text-xs">
            {categories.map((cat) => (
              <li key={cat.id}>
                <Link
                  href={`/kategori/${cat.slug}`}
                  className="hover:text-peach-200 transition"
                >
                  {cat.title}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/blog" className="hover:text-peach-200 transition">
                Dermatoloji Blog &amp; Makaleler
              </Link>
            </li>
          </ul>
        </div>

        {/* Quick Links Column */}
        <div className="space-y-4">
          <h4 className="text-white font-semibold text-sm tracking-wide uppercase">
            Kurumsal &amp; Bilgi
          </h4>
          <ul className="space-y-2 text-xs">
            <li>
              <Link href="/#hakkimda" className="hover:text-peach-200 transition">
                Prof. Dr. Mustafa Özdemir Özgeçmiş
              </Link>
            </li>
            <li>
              <Link href="/#iletisim" className="hover:text-peach-200 transition">
                Klinik Konumu &amp; Ulaşım
              </Link>
            </li>
            <li>
              <Link href="/kvkk" className="hover:text-peach-200 transition">
                KVKK &amp; Aydınlatma Metni
              </Link>
            </li>
            <li>
              <Link href="/kvkk" className="hover:text-peach-200 transition">
                Çerez Politikası
              </Link>
            </li>
          </ul>
        </div>

        {/* Contact Column */}
        <div className="space-y-4">
          <h4 className="text-white font-semibold text-sm tracking-wide uppercase">
            İletişim &amp; Randevu
          </h4>
          <div className="space-y-3 text-xs">
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-bronze-400 shrink-0 mt-0.5" />
              <span>{address}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-bronze-400 shrink-0" />
              <TrackedPhoneLink
                phone={phone}
                className="hover:text-white transition"
              />
            </div>
            {secondPhone.trim() && (
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-bronze-400 shrink-0" />
                <TrackedPhoneLink
                  phone={secondPhone}
                  className="hover:text-white transition"
                />
              </div>
            )}
            <div className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-bronze-400 shrink-0" />
              <a href={`mailto:${email}`} className="hover:text-white transition">
                {email}
              </a>
            </div>
            <div className="flex items-center gap-2.5">
              <Clock className="w-4 h-4 text-bronze-400 shrink-0" />
              <span>{workingHours}</span>
            </div>
          </div>
        </div>

        {/* Legal Notice Column */}
        <div className="space-y-4 md:col-span-2 lg:col-span-1">
          <h4 className="text-white font-semibold text-sm tracking-wide uppercase">
            Bilgilendirme
          </h4>
          <p className="text-peach-100/70 text-xs leading-relaxed">
            {legalNotice}
          </p>
          {formattedLastUpdated && effectiveLastUpdated && (
            <p className="pt-2.5 border-t border-espresso-800/80 text-[11px] text-bronze-400/85">
              Son Güncellenme Tarihi:{' '}
              <time
                dateTime={effectiveLastUpdated.toISOString()}
                className="text-peach-100/85 font-medium"
              >
                {formattedLastUpdated}
              </time>
            </p>
          )}
        </div>
      </div>

      {/* Bottom Copyright Bar */}
      <div className="bg-espresso-900/90 border-t border-espresso-800 py-5">
        <div className="max-w-7xl mx-auto px-6 text-[11px] text-peach-100/60 flex flex-col sm:flex-row justify-between items-center gap-2">
          <span>
            © {currentYear} Prof. Dr. Mustafa Özdemir. Tüm Hakları Saklıdır.
          </span>
          <span className="text-bronze-400/70">
            Ataköy Towers, Bakırköy / İstanbul • Web Yazılım:{' '}
            <a
              href="https://gokdenizayrilmis.com"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-peach-200 underline decoration-bronze-400/40 underline-offset-2 transition"
            >
              Gökdeniz Ayrılmış
            </a>
          </span>
        </div>
      </div>
    </footer>
  );
}
