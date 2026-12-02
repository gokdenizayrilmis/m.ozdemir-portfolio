'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, m } from 'motion/react';
import { Category, SiteSettings, Treatment } from '@/types';
import { Phone, Menu, X, ChevronDown, ArrowRight, Globe } from 'lucide-react';
import ContactActionButtons from '@/components/public/ContactActionButtons';
import { trackConversionClick } from '@/hooks/use-utm-tracker';
import { formatPhoneNumber } from '@/utils/cn';
import {
  DEFAULT_LOCALE,
  getDictionary,
  LOCALE_META,
  LOCALES,
  localizePath,
  stripLocaleFromPathname,
  type Locale,
} from '@/i18n';

interface HeaderProps {
  categories: Category[];
  treatments: Treatment[];
  settings: SiteSettings | null;
  locale?: Locale;
}

const MAIN_BRANCH_SLUGS = [
  'dermatoloji',
  'kozmetik-dermatoloji',
  'sac-hastaliklari',
  'lazer',
] as const;

export default function Header({
  categories,
  treatments,
  settings,
  locale = DEFAULT_LOCALE,
}: HeaderProps) {
  const pathname = usePathname() || '/';
  const cleanPathname = stripLocaleFromPathname(pathname);
  const isHomePage = !cleanPathname || cleanPathname === '/';
  const dict = getDictionary(locale);

  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openBranchSlug, setOpenBranchSlug] = useState<string | null>(null);
  const escapeClosedRef = useRef(false);
  const [mobileOpenBranch, setMobileOpenBranch] = useState<string | null>(null);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 30);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // While the mobile menu is open: lock background scrolling and close on Escape.
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileMenuOpen]);

  // Transparent only when on Home Page and at the top of the page
  const isTransparent = isHomePage && !isScrolled && !mobileMenuOpen;

  const phone = settings?.phoneNumbers?.[0] || '+90 552 265 64 36';
  const whatsappNumber = settings?.whatsAppNumber || '905522656436';
  const logoSrc = '/corporate/logo.png';

  const handlePhoneClick = () => {
    trackConversionClick('PhoneClick');
  };

  const handleHomeSectionClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    sectionId?: string
  ) => {
    setMobileMenuOpen(false);
    if (!isHomePage) return;

    if (!sectionId) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const target = document.getElementById(sectionId);
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const branches = MAIN_BRANCH_SLUGS.map((slug) => {
    const matchedCat = categories.find((c) => c.slug === slug);
    const branchLabel =
      dict.nav.branches[slug as keyof typeof dict.nav.branches] ||
      matchedCat?.title ||
      slug;
    const branchTreatments = treatments
      .filter((t) => t.categorySlug === slug)
      .sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));

    return {
      slug,
      label: branchLabel,
      fullTitle: matchedCat?.title || branchLabel,
      treatments: branchTreatments,
    };
  });

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          isTransparent
            ? 'bg-transparent border-b border-white/10'
            : 'bg-white/95 backdrop-blur-md border-b border-bronze-200/80 shadow-md'
        }`}
      >
        {/* Main Navbar */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-4 xl:px-6 h-20 lg:h-[90px] flex items-center justify-between gap-3">
          {/* Left: Clickable Logo Emblem */}
          <Link
            href={localizePath('/', locale)}
            onClick={(e) => handleHomeSectionClick(e)}
            aria-label={dict.nav.logoAria}
            className="flex items-center shrink-0 rounded-xl transition-all duration-300 hover:opacity-90 focus:outline-none overflow-visible"
          >
            {logoSrc ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={logoSrc}
                alt="Prof. Dr. Mustafa Özdemir"
                width={180}
                height={125}
                fetchPriority="high"
                decoding="async"
                style={{ height: '125px', width: 'auto', maxWidth: 'none' }}
                className={`-my-6 object-contain object-left transition-all duration-300 ${
                  isTransparent
                    ? 'brightness-125 contrast-110 drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)]'
                    : ''
                }`}
              />
            ) : (
              <span className="text-lg font-serif font-bold text-espresso-900">
                Prof. Dr. Mustafa Özdemir
              </span>
            )}
          </Link>

          {/* Center: Desktop Navigation + Language Switcher */}
          <div className="hidden lg:flex items-center gap-3 xl:gap-5">
            <nav
              className={`flex items-center gap-2 xl:gap-4 text-[12px] xl:text-[13px] font-semibold transition-colors duration-300 ${
                isTransparent ? 'text-white' : 'text-espresso-800'
              }`}
            >
              <Link
                href={localizePath('/', locale)}
                onClick={(e) => handleHomeSectionClick(e)}
                className={`transition whitespace-nowrap py-2 ${
                  isTransparent ? 'hover:text-peach-200' : 'hover:text-bronze-600'
                }`}
              >
                {dict.nav.home}
              </Link>

              <Link
                href={localizePath('/#hakkimda', locale)}
                onClick={(e) => handleHomeSectionClick(e, 'hakkimda')}
                className={`transition whitespace-nowrap py-2 ${
                  isTransparent ? 'hover:text-peach-200' : 'hover:text-bronze-600'
                }`}
              >
                {dict.nav.about}
              </Link>

              <Link
                href={localizePath('/#klinik-galeri', locale)}
                onClick={(e) => handleHomeSectionClick(e, 'klinik-galeri')}
                className={`transition whitespace-nowrap py-2 ${
                  isTransparent ? 'hover:text-peach-200' : 'hover:text-bronze-600'
                }`}
              >
                {dict.nav.clinic}
              </Link>

              {/* 4 Main Expertise Branches with Hover Dropdowns */}
              {branches.map((branch, branchIndex) => {
                const isOpen = openBranchSlug === branch.slug;
                const isMultiColumn = branch.treatments.length > 8;
                // Later branches open towards the inline-start side so wide
                // panels stay inside the viewport at 1024px (LTR and RTL).
                const alignEnd = branchIndex >= Math.ceil(branches.length / 2);
                const panelId = `nav-panel-${branch.slug}`;

                return (
                  <div
                    key={branch.slug}
                    className="relative"
                    onMouseEnter={() => setOpenBranchSlug(branch.slug)}
                    onMouseLeave={() => setOpenBranchSlug(null)}
                    // Keyboard support: open while focus is inside, close when it leaves or on Escape.
                    onFocus={() => {
                      // Focus returning to the trigger after Escape must not reopen the panel.
                      if (escapeClosedRef.current) {
                        escapeClosedRef.current = false;
                        return;
                      }
                      setOpenBranchSlug(branch.slug);
                    }}
                    onBlur={(e) => {
                      if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                        setOpenBranchSlug(null);
                      }
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Escape' && isOpen) {
                        e.stopPropagation();
                        setOpenBranchSlug(null);
                        const trigger = e.currentTarget.querySelector('a') as HTMLElement | null;
                        if (trigger && document.activeElement !== trigger) {
                          escapeClosedRef.current = true;
                          trigger.focus();
                        }
                      }
                    }}
                  >
                    <Link
                      href={localizePath(`/kategori/${branch.slug}`, locale)}
                      aria-expanded={isOpen}
                      aria-controls={isOpen ? panelId : undefined}
                      className={`flex items-center gap-1 py-2 whitespace-nowrap transition ${
                        isTransparent
                          ? isOpen
                            ? 'text-peach-200'
                            : 'hover:text-peach-200'
                          : isOpen
                            ? 'text-bronze-700'
                            : 'hover:text-bronze-600'
                      }`}
                    >
                      <span>{branch.label}</span>
                      <ChevronDown
                        className={`w-3.5 h-3.5 transition-transform duration-150 ${
                          isOpen
                            ? isTransparent
                              ? 'rotate-180 text-peach-200'
                              : 'rotate-180 text-bronze-700'
                            : isTransparent
                              ? 'text-white/75'
                              : 'text-bronze-400'
                        }`}
                      />
                    </Link>

                    <AnimatePresence>
                      {isOpen && (
                        <m.div
                          initial={{ opacity: 0, y: 8, scale: 0.98 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 6, scale: 0.98 }}
                          transition={{
                            duration: 0.16,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          id={panelId}
                          className={`absolute top-full ${alignEnd ? 'end-0' : 'start-0'} bg-white rounded-2xl shadow-2xl border border-bronze-200/90 p-3 z-50 ${
                            isMultiColumn ? 'w-[520px]' : 'w-72'
                          }`}
                        >
                          <div className="px-3 py-2 mb-1.5 border-b border-bronze-100 flex items-center justify-between gap-2">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-bronze-700">
                              {branch.fullTitle}
                            </span>
                            <Link
                              href={localizePath(
                                `/kategori/${branch.slug}`,
                                locale
                              )}
                              onClick={() => setOpenBranchSlug(null)}
                              className="text-[11px] font-semibold text-espresso-700 hover:text-bronze-700 inline-flex items-center gap-1 shrink-0"
                            >
                              <span>{dict.nav.viewAll}</span>
                              <ArrowRight className="w-3 h-3 rtl:rotate-180" />
                            </Link>
                          </div>

                          {branch.treatments.length > 0 ? (
                            <div
                              className={`grid gap-1 ${
                                isMultiColumn ? 'grid-cols-2' : 'grid-cols-1'
                              }`}
                            >
                              {branch.treatments.map((t) => (
                                <Link
                                  key={t.id}
                                  href={localizePath(`/${t.slug}`, locale)}
                                  onClick={() => setOpenBranchSlug(null)}
                                  className="px-3 py-2 rounded-xl text-xs font-medium text-espresso-800 hover:bg-peach-50 hover:text-bronze-800 transition flex items-center justify-between group/item"
                                >
                                  <span className="truncate">{t.title}</span>
                                  <ArrowRight className="w-3 h-3 text-bronze-600 opacity-0 group-hover/item:opacity-100 transition shrink-0 ms-2 rtl:rotate-180" />
                                </Link>
                              ))}
                            </div>
                          ) : (
                            <Link
                              href={localizePath(
                                `/kategori/${branch.slug}`,
                                locale
                              )}
                              onClick={() => setOpenBranchSlug(null)}
                              className="block px-3 py-2 text-xs text-espresso-700 hover:text-bronze-800"
                            >
                              {branch.label} {dict.nav.exploreBranchSuffix}
                            </Link>
                          )}
                        </m.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}

              <Link
                href={localizePath('/blog', locale)}
                className={`transition whitespace-nowrap py-2 ${
                  isTransparent ? 'hover:text-peach-200' : 'hover:text-bronze-600'
                }`}
              >
                {dict.nav.articles}
              </Link>

              <Link
                href={localizePath('/#iletisim', locale)}
                onClick={(e) => handleHomeSectionClick(e, 'iletisim')}
                className={`transition whitespace-nowrap py-2 ${
                  isTransparent ? 'hover:text-peach-200' : 'hover:text-bronze-600'
                }`}
              >
                {dict.nav.contact}
              </Link>
            </nav>

            {/* Desktop Language Switcher (TR | EN | AR) */}
            <div
              role="group"
              aria-label={dict.nav.languageLabel}
              className={`inline-flex items-center p-0.5 rounded-full border text-[11px] font-bold transition-colors ${
                isTransparent
                  ? 'bg-white/10 border-white/25 text-white backdrop-blur-sm'
                  : 'bg-peach-50/80 border-bronze-200/80 text-espresso-800'
              }`}
            >
              {LOCALES.map((targetLocale) => {
                const isActive = targetLocale === locale;
                const targetHref = localizePath(cleanPathname, targetLocale);
                return (
                  <Link
                    key={targetLocale}
                    href={targetHref}
                    hrefLang={targetLocale}
                    aria-current={isActive ? 'true' : undefined}
                    title={LOCALE_META[targetLocale].nativeLabel}
                    className={`px-2 py-1 rounded-full transition-all ${
                      isActive
                        ? isTransparent
                          ? 'bg-white text-espresso-950 shadow-sm'
                          : 'bg-espresso-900 text-white shadow-sm'
                        : isTransparent
                          ? 'text-white/80 hover:text-white'
                          : 'text-espresso-800/75 hover:text-espresso-950'
                    }`}
                  >
                    {LOCALE_META[targetLocale].shortLabel}
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Mobile Right Controls (Language Pill + Call + Hamburger) */}
          {/* Below 400px the language pill is hidden: logo + call + menu would
              otherwise overflow, and the opened menu has its own language strip. */}
          <div className="flex lg:hidden items-center gap-1.5 shrink-0">
            <div
              role="group"
              aria-label={dict.nav.languageLabel}
              className={`hidden min-[400px]:inline-flex items-center p-0.5 rounded-full border text-[10px] font-bold ${
                isTransparent
                  ? 'bg-white/15 border-white/25 text-white'
                  : 'bg-peach-50 border-bronze-200 text-espresso-800'
              }`}
            >
              {LOCALES.map((targetLocale) => {
                const isActive = targetLocale === locale;
                return (
                  <Link
                    key={targetLocale}
                    href={localizePath(cleanPathname, targetLocale)}
                    hrefLang={targetLocale}
                    aria-current={isActive ? 'true' : undefined}
                    className={`px-1.5 py-0.5 rounded-full transition ${
                      isActive
                        ? isTransparent
                          ? 'bg-white text-espresso-950'
                          : 'bg-espresso-900 text-white'
                        : isTransparent
                          ? 'text-white/80'
                          : 'text-espresso-800/70'
                    }`}
                  >
                    {LOCALE_META[targetLocale].shortLabel}
                  </Link>
                );
              })}
            </div>

            <a
              href={`tel:${formatPhoneNumber(phone)}`}
              onClick={handlePhoneClick}
              className={`p-2 rounded-lg transition ${
                isTransparent
                  ? 'text-white bg-white/15 hover:bg-white/25'
                  : 'text-bronze-700 bg-peach-50 hover:bg-peach-100'
              }`}
              aria-label={dict.nav.callNow}
              title={dict.nav.callNow}
            >
              <Phone className="w-5 h-5" />
            </a>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-menu"
              className={`p-2 rounded-lg focus:outline-none transition ${
                isTransparent
                  ? 'text-white hover:bg-white/15'
                  : 'text-espresso-900 hover:bg-peach-50'
              }`}
              aria-label={dict.nav.menu}
            >
              {mobileMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu Dropdown */}
        {mobileMenuOpen && (
          <div
            id="mobile-menu"
            // Height leaves room for the header (5rem) and the sticky contact bar
            // (~4.5rem + safe area) so the last items are never hidden behind it.
            className="lg:hidden bg-white border-b border-bronze-200 px-6 py-6 shadow-xl space-y-3 max-h-[calc(100dvh-9.5rem-env(safe-area-inset-bottom))] overflow-y-auto overscroll-contain"
          >
            <Link
              href={localizePath('/', locale)}
              onClick={(e) => handleHomeSectionClick(e)}
              className="block text-sm font-bold text-espresso-900 hover:text-bronze-700 py-1"
            >
              {dict.nav.home}
            </Link>
            <Link
              href={localizePath('/#hakkimda', locale)}
              onClick={(e) => handleHomeSectionClick(e, 'hakkimda')}
              className="block text-sm font-bold text-espresso-900 hover:text-bronze-700 py-1"
            >
              {dict.nav.about}
            </Link>
            <Link
              href={localizePath('/#klinik-galeri', locale)}
              onClick={(e) => handleHomeSectionClick(e, 'klinik-galeri')}
              className="block text-sm font-bold text-espresso-900 hover:text-bronze-700 py-1"
            >
              {dict.nav.clinic}
            </Link>

            <div className="border-t border-b border-bronze-100 py-3 space-y-2">
              <span className="text-[11px] uppercase font-bold tracking-wider text-bronze-700 block">
                {dict.nav.branchesHeadingMobile}
              </span>
              {branches.map((branch) => {
                const isExpanded = mobileOpenBranch === branch.slug;
                return (
                  <div key={branch.slug} className="space-y-1">
                    <div className="flex items-center justify-between">
                      <Link
                        href={localizePath(`/kategori/${branch.slug}`, locale)}
                        onClick={() => setMobileMenuOpen(false)}
                        className="text-sm font-semibold text-espresso-800 hover:text-bronze-700 py-1"
                      >
                        {branch.label}
                      </Link>
                      <button
                        type="button"
                        onClick={() =>
                          setMobileOpenBranch(isExpanded ? null : branch.slug)
                        }
                        aria-label={`${branch.label}`}
                        aria-expanded={isExpanded}
                        className="p-1.5 text-bronze-600 hover:text-bronze-800 rounded-lg"
                      >
                        <ChevronDown
                          className={`w-4 h-4 transition-transform ${
                            isExpanded ? 'rotate-180 text-bronze-700' : ''
                          }`}
                        />
                      </button>
                    </div>

                    {isExpanded && (
                      <div className="ps-3 border-s-2 border-peach-200 space-y-1.5 py-1">
                        {branch.treatments.map((t) => (
                          <Link
                            key={t.id}
                            href={localizePath(`/${t.slug}`, locale)}
                            onClick={() => setMobileMenuOpen(false)}
                            className="block text-xs text-espresso-700 hover:text-bronze-800 py-0.5"
                          >
                            • {t.title}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <Link
              href={localizePath('/blog', locale)}
              onClick={() => setMobileMenuOpen(false)}
              className="block text-sm font-bold text-espresso-900 hover:text-bronze-700 py-1"
            >
              {dict.nav.articles}
            </Link>
            <Link
              href={localizePath('/#iletisim', locale)}
              onClick={(e) => handleHomeSectionClick(e, 'iletisim')}
              className="block text-sm font-bold text-espresso-900 hover:text-bronze-700 py-1"
            >
              {dict.nav.contact}
            </Link>

            {/* Mobile Language Selector Strip */}
            <div className="pt-2 pb-1 flex items-center justify-between gap-2 border-t border-bronze-100">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-espresso-800/75">
                <Globe className="w-3.5 h-3.5 text-bronze-700" />
                <span>{dict.nav.languageLabel}</span>
              </span>
              <div className="flex items-center gap-1.5">
                {LOCALES.map((targetLocale) => {
                  const isActive = targetLocale === locale;
                  return (
                    <Link
                      key={targetLocale}
                      href={localizePath(cleanPathname, targetLocale)}
                      hrefLang={targetLocale}
                      aria-current={isActive ? 'true' : undefined}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition ${
                        isActive
                          ? 'bg-espresso-900 text-white border-espresso-900'
                          : 'bg-peach-50/70 text-espresso-800 border-bronze-200'
                      }`}
                    >
                      {LOCALE_META[targetLocale].nativeLabel}
                    </Link>
                  );
                })}
              </div>
            </div>

            <ContactActionButtons
              phone={phone}
              whatsappNumber={whatsappNumber}
              whatsappMessage={dict.buttons.whatsappDefaultMsg}
              callLabel={dict.buttons.callUs}
              whatsappLabel={dict.buttons.whatsappReach}
              layout="stack"
              className="pt-2"
            />
          </div>
        )}
      </header>
    </>
  );
}
