'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { FadeIn } from '@/components/public/MotionPrimitives';
import {
  Building2,
  ChevronLeft,
  ChevronRight,
  Expand,
  Pause,
  Play,
  Sparkles,
  X,
} from 'lucide-react';

interface GalleryItem {
  id: string;
  type: 'video' | 'image';
  src: string;
  badge: string;
  title: string;
  subtitle: string;
  width: number;
  height: number;
  gridClassName: string;
  objectPositionClassName?: string;
}

const CLINIC_GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'clinic-tour',
    type: 'video',
    src: '/clinic/clinic-tour.mp4',
    badge: 'Sanal Klinik Turu',
    title: 'Kliniğimize Hoş Geldiniz',
    subtitle:
      'Ataköy Towers B-Blok Kat 13’te yer alan ferah karşılama ve hasta kabul alanımız.',
    width: 720,
    height: 1280,
    gridClassName:
      'order-1 col-span-1 aspect-[9/14] lg:order-none lg:col-span-4 lg:row-span-2 lg:aspect-auto',
    objectPositionClassName: 'object-center',
  },
  {
    id: 'consultation-room',
    type: 'image',
    src: '/clinic/doctor-consultation-room.jpg',
    badge: 'Doktor Odası',
    title: 'Doktor Görüşme & Muayene Odası',
    subtitle:
      'Panoramik İstanbul manzaralı, mahremiyet ve konfor odaklı uzman doktor konsültasyon alanı.',
    width: 2048,
    height: 1152,
    gridClassName:
      'order-3 col-span-2 aspect-[16/10] lg:order-none lg:col-span-8 lg:row-span-1 lg:aspect-auto',
    objectPositionClassName: 'object-[center_58%]',
  },
  {
    id: 'laser-room',
    type: 'image',
    src: '/clinic/laser-procedure-room.jpg',
    badge: 'Lazer Teknolojisi',
    title: 'Lazer & Dermatolojik Uygulama Ünitesi',
    subtitle:
      'FDA onaylı yeni nesil lazer sistemleri ile steril ve güvenli uygulama odamız.',
    width: 2048,
    height: 1152,
    gridClassName:
      'order-4 col-span-1 aspect-[4/3] lg:order-none lg:col-span-4 lg:row-span-1 lg:aspect-auto',
    objectPositionClassName: 'object-center',
  },
  {
    id: 'dermatoscopy-room',
    type: 'image',
    src: '/clinic/dermatoscopy-room.jpg',
    badge: 'Dijital Tanı',
    title: 'Dermatoskopi & Klinik Muayene Odası',
    subtitle:
      'Ben taraması ve deri hastalıklarında yüksek çözünürlüklü dijital görüntüleme ünitesi.',
    width: 2048,
    height: 1152,
    gridClassName:
      'order-5 col-span-1 aspect-[4/3] lg:order-none lg:col-span-4 lg:row-span-1 lg:aspect-auto',
    objectPositionClassName: 'object-center',
  },
  {
    id: 'waiting-lounge',
    type: 'image',
    src: '/clinic/waiting-lounge.jpg',
    badge: 'Konfor Alanı',
    title: 'Hasta Dinlenme & Bekleme Salonu',
    subtitle:
      'Randevu öncesi misafirlerimizin huzurla ağırlanması için tasarlanan geniş bekleme alanı.',
    width: 1152,
    height: 2048,
    gridClassName:
      'order-2 col-span-1 aspect-[9/14] lg:order-none lg:col-span-4 lg:row-span-1 lg:aspect-auto',
    objectPositionClassName: 'object-[center_62%]',
  },
  {
    id: 'clinic-entrance',
    type: 'image',
    src: '/clinic/clinic-entrance.jpg',
    badge: 'Ataköy Towers',
    title: 'Klinik Girişi & Karşılama',
    subtitle:
      'Uluslararası sağlık standartlarına uygun, kolay ulaşılabilir modern klinik girişimiz.',
    width: 945,
    height: 528,
    gridClassName:
      'order-6 col-span-1 aspect-[4/3] lg:order-none lg:col-span-4 lg:row-span-1 lg:aspect-auto',
    objectPositionClassName: 'object-center',
  },
  {
    id: 'reception-desk',
    type: 'image',
    src: '/clinic/reception-desk.jpg',
    badge: 'Hasta Kabul',
    title: 'Danışma & Randevu Koordinasyonu',
    subtitle:
      'Tedavi ve kontrol süreçlerinizin titizlikle planlandığı karşılama bankomuz.',
    width: 1152,
    height: 2048,
    gridClassName:
      'order-7 col-span-1 aspect-[4/3] lg:order-none lg:col-span-4 lg:row-span-1 lg:aspect-auto',
    objectPositionClassName: 'object-[center_40%]',
  },
];

export default function ClinicGallerySection() {
  const dialogId = useId();
  const dialogTitleId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inlineVideoRef = useRef<HTMLVideoElement>(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isInlineVideoPlaying, setIsInlineVideoPlaying] = useState(true);

  const activeItem = CLINIC_GALLERY_ITEMS[activeIndex] ?? CLINIC_GALLERY_ITEMS[0];

  const openLightboxAt = (index: number) => {
    setActiveIndex(index);
    setIsModalOpen(true);
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) {
      dialog.showModal();
    }
  };

  const showPrevious = () => {
    setActiveIndex((prev) =>
      prev === 0 ? CLINIC_GALLERY_ITEMS.length - 1 : prev - 1
    );
  };

  const showNext = () => {
    setActiveIndex((prev) =>
      prev === CLINIC_GALLERY_ITEMS.length - 1 ? 0 : prev + 1
    );
  };

  const toggleInlineVideo = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    const video = inlineVideoRef.current;
    if (!video) return;

    if (video.paused) {
      video.play().catch(() => {});
      setIsInlineVideoPlaying(true);
    } else {
      video.pause();
      setIsInlineVideoPlaying(false);
    }
  };

  // Respect prefers-reduced-motion for inline looping video
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mediaQuery.matches && inlineVideoRef.current) {
      inlineVideoRef.current.pause();
      setIsInlineVideoPlaying(false);
    }
  }, []);

  // Light-dismiss fallback for browsers without native dialog `closedby` support
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = '';
      setIsModalOpen(false);
    };
    dialog.addEventListener('close', handleClose);

    let cleanupFallback: (() => void) | undefined;
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      const handleBackdropClick = (event: MouseEvent) => {
        if (event.target !== dialog) return;
        const rect = dialog.getBoundingClientRect();
        const isDialogContent =
          rect.top <= event.clientY &&
          event.clientY <= rect.top + rect.height &&
          rect.left <= event.clientX &&
          event.clientX <= rect.left + rect.width;

        if (!isDialogContent) {
          dialog.close();
        }
      };

      dialog.addEventListener('click', handleBackdropClick);
      cleanupFallback = () =>
        dialog.removeEventListener('click', handleBackdropClick);
    }

    return () => {
      dialog.removeEventListener('close', handleClose);
      cleanupFallback?.();
    };
  }, []);

  // Left / Right keyboard navigation while modal is open
  useEffect(() => {
    if (!isModalOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        showPrevious();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        showNext();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isModalOpen]);

  return (
    <section
      id="klinik-galeri"
      className="scroll-mt-28 max-w-7xl mx-auto px-4 sm:px-6 space-y-10"
    >
      {/* Top Section Header */}
      <FadeIn className="text-center max-w-3xl mx-auto space-y-3.5">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-peach-50 border border-peach-200 text-espresso-800 text-xs font-bold shadow-sm">
          <Building2 className="w-3.5 h-3.5 text-bronze-700 shrink-0" />
          <span>Klinik Atmosferi &amp; Teknoloji Donanımı</span>
        </div>

        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-sans font-extrabold tracking-tight text-espresso-900 leading-tight">
          Modern Mimari, Steril Konfor ve İleri Teknoloji
        </h2>

        <div className="flex items-center justify-center gap-1.5">
          <span className="w-8 h-0.5 bg-[#B8924A] rounded-full" />
          <span className="w-2 h-0.5 bg-[#B8924A]/60 rounded-full" />
        </div>

        <p className="text-xs sm:text-sm md:text-[15px] text-espresso-800/75 leading-relaxed pt-0.5">
          Ataköy Towers&apos;ta yer alan kliniğimizde; hasta mahremiyetini,
          hijyeni ve konforu ön planda tutan muayene odalarımızı, lazer
          ünitelerimizi ve dinlenme alanlarımızı yakından inceleyin.
        </p>
      </FadeIn>

      {/* Architectural Bento Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-12 lg:grid-rows-[275px_245px_285px] gap-3.5 sm:gap-5">
        {CLINIC_GALLERY_ITEMS.map((item, index) => {
          const isVideo = item.type === 'video';
          const isFeaturedWide = item.id === 'consultation-room';

          return (
            <div
              key={item.id}
              className={`group relative rounded-2xl sm:rounded-3xl overflow-hidden bg-espresso-950 border border-bronze-200/70 shadow-sm hover:shadow-xl hover:shadow-espresso-950/15 hover:border-bronze-400/90 transition-all duration-300 ${item.gridClassName}`}
            >
              {/* Full-Card Lightbox Trigger */}
              <button
                type="button"
                onClick={() => openLightboxAt(index)}
                aria-label={`${item.title} görselini tam ekran incele`}
                className="relative w-full h-full block text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-bronze-500 focus-visible:ring-inset"
              >
                {isVideo ? (
                  <video
                    ref={inlineVideoRef}
                    src={item.src}
                    autoPlay
                    muted
                    loop
                    playsInline
                    preload="metadata"
                    className={`w-full h-full object-cover ${item.objectPositionClassName ?? 'object-center'} group-hover:scale-[1.03] transition-transform duration-700`}
                  />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.src}
                    alt={`Prof. Dr. Mustafa Özdemir Kliniği — ${item.title}`}
                    width={item.width}
                    height={item.height}
                    loading="lazy"
                    decoding="async"
                    className={`w-full h-full object-cover ${item.objectPositionClassName ?? 'object-center'} group-hover:scale-[1.04] transition-transform duration-700`}
                  />
                )}

                {/* Layered Warm Gradient Overlay for Editorial Legibility */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#16110E]/90 via-[#16110E]/25 via-45% to-transparent opacity-90 group-hover:opacity-95 transition-opacity"
                />

                {/* Top Badge + Expand Pill */}
                <div className="absolute top-3 left-3 right-3 sm:top-4 sm:left-4 sm:right-4 flex items-center justify-between gap-2 pointer-events-none">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-espresso-950/70 backdrop-blur-md border border-white/15 text-[10px] sm:text-[11px] font-semibold text-peach-100 tracking-wide">
                    {isVideo ? (
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    ) : (
                      <Sparkles className="w-3 h-3 text-bronze-400 shrink-0" />
                    )}
                    <span>{item.badge}</span>
                  </span>

                  <span className="w-8 h-8 rounded-full bg-espresso-950/65 backdrop-blur-md border border-white/15 text-peach-100 flex items-center justify-center opacity-80 sm:opacity-0 sm:group-hover:opacity-100 transition-all duration-200">
                    <Expand className="w-3.5 h-3.5" />
                  </span>
                </div>

                {/* Bottom Caption */}
                <div className="absolute inset-x-0 bottom-0 p-3.5 sm:p-5 space-y-1 pointer-events-none">
                  <h3
                    className={`font-sans font-bold text-white leading-snug drop-shadow-sm ${
                      isFeaturedWide || isVideo
                        ? 'text-sm sm:text-lg'
                        : 'text-xs sm:text-[15px]'
                    }`}
                  >
                    {item.title}
                  </h3>
                  <p
                    className={`text-[11px] sm:text-xs text-peach-100/80 leading-relaxed line-clamp-2 ${
                      isFeaturedWide || isVideo
                        ? 'hidden sm:block max-w-xl'
                        : 'hidden xl:block'
                    }`}
                  >
                    {item.subtitle}
                  </p>
                </div>
              </button>

              {/* Separate Play/Pause Button for Inline Video Card */}
              {isVideo && (
                <button
                  type="button"
                  onClick={toggleInlineVideo}
                  aria-label={
                    isInlineVideoPlaying
                      ? 'Klinik turu videosunu duraklat'
                      : 'Klinik turu videosunu oynat'
                  }
                  title={isInlineVideoPlaying ? 'Duraklat' : 'Oynat'}
                  className="absolute bottom-3.5 right-3.5 sm:bottom-5 sm:right-5 z-10 w-9 h-9 rounded-full bg-white/15 hover:bg-[#B8864B] backdrop-blur-md border border-white/25 text-white flex items-center justify-center shadow-md transition-colors"
                >
                  {isInlineVideoPlaying ? (
                    <Pause className="w-4 h-4" />
                  ) : (
                    <Play className="w-4 h-4 translate-x-0.5" />
                  )}
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Native Accessible Lightbox Modal (<dialog>) */}
      <dialog
        ref={dialogRef}
        id={dialogId}
        aria-labelledby={dialogTitleId}
        {...({ closedby: 'any' } as Record<string, string>)}
        className="m-auto p-0 w-[calc(100%-1.25rem)] sm:w-[calc(100%-3rem)] max-w-5xl max-h-[92dvh] rounded-3xl bg-espresso-950 text-white border border-white/15 shadow-2xl overflow-hidden open:flex flex-col"
      >
        {/* Modal Top Header */}
        <div className="px-4 sm:px-6 py-3.5 sm:py-4 bg-espresso-900/95 border-b border-white/10 flex items-center justify-between gap-4 shrink-0">
          <div className="min-w-0 space-y-0.5">
            <div className="flex items-center gap-2 text-[11px] font-semibold text-bronze-400">
              <span>{activeItem.badge}</span>
              <span>•</span>
              <span className="tabular-nums text-peach-100/70">
                {activeIndex + 1} / {CLINIC_GALLERY_ITEMS.length}
              </span>
            </div>
            <h1
              id={dialogTitleId}
              className="text-sm sm:text-base font-sans font-bold text-white truncate"
            >
              {activeItem.title}
            </h1>
          </div>

          <form method="dialog" className="shrink-0">
            <button
              type="submit"
              autoFocus
              aria-label="Galeriyi kapat"
              className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 text-peach-100 hover:text-white flex items-center justify-center transition"
            >
              <X className="w-5 h-5" />
            </button>
          </form>
        </div>

        {/* Main Viewer Stage */}
        <div className="relative flex-1 min-h-0 bg-[#0E0B09] flex items-center justify-center px-3 py-4 sm:px-14 sm:py-6 overflow-hidden">
          {/* Previous Button */}
          <button
            type="button"
            onClick={showPrevious}
            aria-label="Önceki görsel"
            className="absolute left-2.5 sm:left-4 z-10 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-espresso-900/80 hover:bg-[#B8864B] border border-white/15 text-white flex items-center justify-center shadow-lg backdrop-blur-md transition"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          {isModalOpen &&
            (activeItem.type === 'video' ? (
              <video
                key={activeItem.id}
                src={activeItem.src}
                controls
                autoPlay
                muted
                loop
                playsInline
                className="max-h-[60dvh] sm:max-h-[64dvh] w-auto max-w-full rounded-2xl shadow-2xl border border-white/10 object-contain"
              />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={activeItem.id}
                src={activeItem.src}
                alt={`Prof. Dr. Mustafa Özdemir Kliniği — ${activeItem.title}`}
                width={activeItem.width}
                height={activeItem.height}
                decoding="async"
                className="max-h-[60dvh] sm:max-h-[64dvh] w-auto max-w-full rounded-2xl shadow-2xl border border-white/10 object-contain"
              />
            ))}

          {/* Next Button */}
          <button
            type="button"
            onClick={showNext}
            aria-label="Sonraki görsel"
            className="absolute right-2.5 sm:right-4 z-10 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-espresso-900/80 hover:bg-[#B8864B] border border-white/15 text-white flex items-center justify-center shadow-lg backdrop-blur-md transition"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Subtitle + Thumbnail Filmstrip */}
        <div className="px-4 sm:px-6 py-3.5 bg-espresso-900/95 border-t border-white/10 space-y-3 shrink-0">
          <p className="text-xs text-peach-100/80 leading-relaxed text-center max-w-2xl mx-auto">
            {activeItem.subtitle}
          </p>

          <div className="flex items-center justify-start sm:justify-center gap-2 overflow-x-auto pb-1">
            {CLINIC_GALLERY_ITEMS.map((thumb, idx) => {
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={thumb.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`${thumb.title} görünümüne geç`}
                  aria-current={isSelected ? 'true' : undefined}
                  className={`relative shrink-0 w-14 h-10 sm:w-16 sm:h-11 rounded-lg overflow-hidden border-2 transition-all ${
                    isSelected
                      ? 'border-[#B8864B] ring-2 ring-[#B8864B]/40 scale-105 opacity-100'
                      : 'border-white/15 opacity-55 hover:opacity-90'
                  }`}
                >
                  {thumb.type === 'video' ? (
                    <div className="w-full h-full bg-espresso-800 flex items-center justify-center text-peach-200">
                      <Play className="w-4 h-4" />
                    </div>
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={thumb.src}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </dialog>
    </section>
  );
}
