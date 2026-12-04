import Link from 'next/link';
import { Category, SiteSettings } from '@/types';
import TrackedPhoneLink from '@/components/public/TrackedPhoneLink';
import CookiePreferencesButton from '@/components/public/CookiePreferencesButton';
import { Phone, Mail, MapPin, Clock, ShieldCheck } from 'lucide-react';
import {
  formatLocalizedDate,
  getEffectiveUpdatedAt,
  parseValidDate,
} from '@/utils/date';
import {
  DEFAULT_LOCALE,
  getDictionary,
  localizePath,
  type Locale,
} from '@/i18n';

interface FooterProps {
  categories: Category[];
  settings: SiteSettings | null;
  lastUpdatedAt?: string | null;
  locale?: Locale;
  /** Shows the "Cookie Preferences" link; only meaningful when tracking tags are configured. */
  showCookiePreferences?: boolean;
}

export default function Footer({
  categories,
  settings,
  lastUpdatedAt,
  locale = DEFAULT_LOCALE,
  showCookiePreferences = false,
}: FooterProps) {
  const dict = getDictionary(locale);
  const currentYear = new Date().getFullYear();
  const effectiveLastUpdated =
    parseValidDate(lastUpdatedAt) ??
    getEffectiveUpdatedAt(settings?.createdAt, settings?.updatedAt);
  const formattedLastUpdated = formatLocalizedDate(effectiveLastUpdated, locale);
  const phone = settings?.phoneNumbers?.[0] || '+90 552 265 64 36';
  const secondPhone = settings?.phoneNumbers?.[1] ?? '';
  const email = settings?.email || 'mustafaozdemir@yahoo.com';
  const workingHours =
    settings?.workingHours || dict.footer.defaultWorkingHours;
  const address =
    settings?.address ||
    'Ataköy 7-8-9-10. Kısım Mah. Çobançeşme E-5 Yanyol Cad. Ataköy Towers B-Blok No:146, 34158 Bakırköy/İstanbul';
  const legalNotice =
    settings?.legalNotice || dict.footer.defaultLegalNotice;

  return (
    <footer className="bg-espresso-950 text-peach-100/75 text-sm border-t border-espresso-900 pb-20 lg:pb-0">
      {/* Upper Footer */}
      <div className="max-w-7xl mx-auto px-6 py-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 xl:gap-10">
        {/* Brand Column */}
        <div className="space-y-4">
          <h2 className="text-xl font-serif font-bold text-white tracking-tight">
            Prof. Dr. Mustafa Özdemir
          </h2>
          <p className="text-xs uppercase tracking-widest text-bronze-400 font-semibold">
            {dict.footer.specialtyLabel}
          </p>
          <p className="text-peach-100/70 text-xs leading-relaxed">
            {dict.footer.brandBio}
          </p>
          <div className="pt-2 flex items-center gap-2 text-xs text-peach-200/80">
            <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
            <span>{dict.footer.ministryApprovedBadge}</span>
          </div>
        </div>

        {/* Categories Column */}
        <div className="space-y-4">
          <h3 className="text-white font-semibold text-sm tracking-wide uppercase">
            {dict.footer.treatmentsHeading}
          </h3>
          <ul className="space-y-2 text-xs">
            {categories.map((cat) => (
              <li key={cat.id}>
                <Link
                  href={localizePath(`/kategori/${cat.slug}`, locale)}
                  className="hover:text-peach-200 transition"
                >
                  {cat.title}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href={localizePath('/blog', locale)}
                className="hover:text-peach-200 transition"
              >
                {dict.footer.blogLink}
              </Link>
            </li>
          </ul>
        </div>

        {/* Quick Links Column */}
        <div className="space-y-4">
          <h3 className="text-white font-semibold text-sm tracking-wide uppercase">
            {dict.footer.corporateHeading}
          </h3>
          <ul className="space-y-2 text-xs">
            <li>
              <Link
                href={localizePath('/#hakkimda', locale)}
                className="hover:text-peach-200 transition"
              >
                {dict.footer.cvLink}
              </Link>
            </li>
            <li>
              <Link
                href={localizePath('/#iletisim', locale)}
                className="hover:text-peach-200 transition"
              >
                {dict.footer.locationLink}
              </Link>
            </li>
            <li>
              <Link
                href={localizePath('/kvkk', locale)}
                className="hover:text-peach-200 transition"
              >
                {dict.footer.kvkkLink}
              </Link>
            </li>
            <li>
              <Link
                href={localizePath('/cerez-politikasi', locale)}
                className="hover:text-peach-200 transition"
              >
                {dict.footer.cookieLink}
              </Link>
            </li>
            {showCookiePreferences && (
              <li>
                <CookiePreferencesButton
                  label={dict.cookieConsent.manage}
                  className="hover:text-peach-200 transition text-start"
                />
              </li>
            )}
          </ul>
        </div>

        {/* Contact Column */}
        <div className="space-y-4">
          <h3 className="text-white font-semibold text-sm tracking-wide uppercase">
            {dict.footer.contactHeading}
          </h3>
          <div className="space-y-3 text-xs">
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-bronze-400 shrink-0 mt-0.5" />
              <span>{address}</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-bronze-400 shrink-0" />
              <TrackedPhoneLink
                phone={phone}
                ariaSuffix={dict.buttons.phoneAriaSuffix}
                className="hover:text-white transition"
              />
            </div>
            {secondPhone.trim() && (
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-bronze-400 shrink-0" />
                <TrackedPhoneLink
                  phone={secondPhone}
                  ariaSuffix={dict.buttons.phoneAriaSuffix}
                  className="hover:text-white transition"
                />
              </div>
            )}
            <div className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-bronze-400 shrink-0" />
              <a
                href={`mailto:${email}`}
                dir="ltr"
                className="hover:text-white transition"
              >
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
          <h3 className="text-white font-semibold text-sm tracking-wide uppercase">
            {dict.footer.noticeHeading}
          </h3>
          <p className="text-peach-100/70 text-xs leading-relaxed">
            {legalNotice}
          </p>
          {formattedLastUpdated && effectiveLastUpdated && (
            <p className="pt-2.5 border-t border-espresso-800/80 text-[11px] text-bronze-400/85">
              {dict.footer.lastUpdatedLabel}:{' '}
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
            © {currentYear} Prof. Dr. Mustafa Özdemir.{' '}
            {dict.footer.copyrightRights}
          </span>
          <span className="text-bronze-400">
            {dict.footer.locationPrefix}{' '}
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
