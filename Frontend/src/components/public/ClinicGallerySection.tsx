'use client';

import Image from '@/components/public/MediaImage';
import { useEffect, useId, useRef, useState } from 'react';
import { FadeIn } from '@/components/public/MotionPrimitives';
import { DEFAULT_LOCALE, getDictionary, type Locale } from '@/i18n';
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
  width: number;
  height: number;
  gridClassName: string;
  objectPositionClassName?: string;
  poster?: string;
}

const CLINIC_GALLERY_MEDIA: GalleryItem[] = [
  {
    id: 'clinic-tour',
    type: 'video',
    src: '/clinic/clinic-tour.mp4',
    poster: '/clinic/clinic-tour-poster.jpg',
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
    width: 1536,
    height: 2048,
    gridClassName:
      'order-7 col-span-1 aspect-[4/3] lg:order-none lg:col-span-4 lg:row-span-1 lg:aspect-auto',
    objectPositionClassName: 'object-[center_40%]',
  },
];

interface ClinicGallerySectionProps {
  locale?: Locale;
}

export default function ClinicGallerySection({
  locale = DEFAULT_LOCALE,
}: ClinicGallerySectionProps) {
  const dict = getDictionary(locale);
  const dialogId = useId();
  const dialogTitleId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inlineVideoRef = useRef<HTMLVideoElement>(null);
  const userPausedVideoRef = useRef(false);
  // Autoplay only on desktop without Data Saver; on mobile the poster shows until the user taps play.
  const autoplayAllowedRef = useRef(false);
  const userStartedVideoRef = useRef(false);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isInlineVideoPlaying, setIsInlineVideoPlaying] = useState(false);

  const galleryItems = CLINIC_GALLERY_MEDIA.map((media) => {
    const text = dict.clinicGallery.items[media.id] ?? {
      badge: '',
      title: '',
      subtitle: '',
    };
    return { ...media, ...text };
  });

  const activeItem = galleryItems[activeIndex] ?? galleryItems[0];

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
      prev === 0 ? galleryItems.length - 1 : prev - 1
    );
  };

  const showNext = () => {
    setActiveIndex((prev) =>
      prev === galleryItems.length - 1 ? 0 : prev + 1
    );
  };

  const enforceSilent = (e: React.SyntheticEvent<HTMLVideoElement>) => {
    const video = e.currentTarget;
    if (!video.muted) video.muted = true;
    if (video.volume !== 0) video.volume = 0;
  };

  const toggleInlineVideo = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    const video = inlineVideoRef.current;
    if (!video) return;

    if (video.paused) {
      userPausedVideoRef.current = false;
      userStartedVideoRef.current = true;
      video.play().catch(() => {});
      setIsInlineVideoPlaying(true);
    } else {
      userPausedVideoRef.current = true;
      video.pause();
      setIsInlineVideoPlaying(false);
    }
  };

  useEffect(() => {
    const video = inlineVideoRef.current;
    if (!video) return;

    video.defaultMuted = true;
    video.muted = true;
    video.volume = 0;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isDesktop = window.matchMedia('(min-width: 768px)').matches;
    const saveData =
      (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;
    autoplayAllowedRef.current = isDesktop && !reducedMotion && !saveData;

    // The tour video (preload="none") is only fetched once it plays: automatically on
    // desktop while it is visible, on mobile only after the user taps play.
    const observer = new IntersectionObserver(
      ([entry]) => {
        const wantsPlayback = autoplayAllowedRef.current || userStartedVideoRef.current;
        if (entry.isIntersecting && wantsPlayback && !userPausedVideoRef.current) {
          video.play().then(() => setIsInlineVideoPlaying(true)).catch(() => {});
        } else if (!entry.isIntersecting && !video.paused) {
          video.pause();
          setIsInlineVideoPlaying(false);
        }
      },
      { threshold: 0.25 }
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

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
          <span>{dict.clinicGallery.badge}</span>
        </div>

        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-sans font-extrabold tracking-tight text-espresso-900 leading-tight">
          {dict.clinicGallery.title}
        </h2>

        <div className="flex items-center justify-center gap-1.5">
          <span className="w-8 h-0.5 bg-[#B8924A] rounded-full" />
          <span className="w-2 h-0.5 bg-[#B8924A]/60 rounded-full" />
        </div>

        <p className="text-xs sm:text-sm md:text-[15px] text-espresso-800/75 leading-relaxed pt-0.5">
          {dict.clinicGallery.subtitle}
        </p>
      </FadeIn>

      {/* Architectural Bento Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-12 lg:grid-rows-[275px_245px_285px] gap-3.5 sm:gap-5">
        {galleryItems.map((item, index) => {
          const isVideo = item.type === 'video';
          const isFeaturedWide = item.id === 'consultation-room';

          return (
            <div
              key={item.id}
              className={`group relative rounded-2xl sm:rounded-3xl overflow-hidden bg-espresso-950 border border-bronze-200/70 shadow-sm hover:shadow-xl hover:shadow-espresso-950/15 hover:border-bronze-400/90 transition-all duration-300 ${item.gridClassName}`}
            >
              <button
                type="button"
                onClick={() => openLightboxAt(index)}
                aria-label={`${item.title} ${dict.clinicGallery.expandAriaSuffix}`}
                className="relative w-full h-full block text-start focus:outline-none focus-visible:ring-2 focus-visible:ring-bronze-500 focus-visible:ring-inset"
              >
                {isVideo ? (
                  <video
                    ref={inlineVideoRef}
                    // preload must be set before src, otherwise the browser
                    // starts downloading the video as soon as src is applied.
                    preload="none"
                    poster={item.poster}
                    muted
                    loop
                    playsInline
                    onVolumeChange={enforceSilent}
                    src={item.src}
                    className={`w-full h-full object-cover ${item.objectPositionClassName ?? 'object-center'} group-hover:scale-[1.03] transition-transform duration-700`}
                  />
                ) : (
                  <Image
                    src={item.src}
                    alt={`Prof. Dr. Mustafa Özdemir — ${item.title}`}
                    width={item.width}
                    height={item.height}
                    sizes="(min-width: 1024px) 40vw, (min-width: 640px) 50vw, 92vw"
                    className={`w-full h-full object-cover ${item.objectPositionClassName ?? 'object-center'} group-hover:scale-[1.04] transition-transform duration-700`}
                  />
                )}

                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#16110E]/90 via-[#16110E]/25 via-45% to-transparent opacity-90 group-hover:opacity-95 transition-opacity"
                />

                <div className="absolute top-3 inset-x-3 sm:top-4 sm:inset-x-4 flex items-center justify-between gap-2 pointer-events-none">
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

              {isVideo && !isInlineVideoPlaying && (
                <button
                  type="button"
                  onClick={toggleInlineVideo}
                  aria-label={dict.clinicGallery.playVideoAria}
                  title={dict.clinicGallery.playTitle}
                  className="md:hidden absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10 w-16 h-16 rounded-full bg-espresso-950/55 backdrop-blur-md border border-white/30 text-white flex items-center justify-center shadow-xl active:scale-95 transition"
                >
                  <Play className="w-7 h-7 translate-x-0.5" />
                </button>
              )}

              {isVideo && (
                <button
                  type="button"
                  onClick={toggleInlineVideo}
                  aria-label={
                    isInlineVideoPlaying
                      ? dict.clinicGallery.pauseVideoAria
                      : dict.clinicGallery.playVideoAria
                  }
                  title={
                    isInlineVideoPlaying
                      ? dict.clinicGallery.pauseTitle
                      : dict.clinicGallery.playTitle
                  }
                  className="absolute bottom-3.5 end-3.5 sm:bottom-5 sm:end-5 z-10 w-9 h-9 rounded-full bg-white/15 hover:bg-[#B8864B] backdrop-blur-md border border-white/25 text-white flex items-center justify-center shadow-md transition-colors"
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
        <div className="px-4 sm:px-6 py-3.5 sm:py-4 bg-espresso-900/95 border-b border-white/10 flex items-center justify-between gap-4 shrink-0">
          <div className="min-w-0 space-y-0.5">
            <div className="flex items-center gap-2 text-[11px] font-semibold text-bronze-400">
              <span>{activeItem.badge}</span>
              <span>•</span>
              <span dir="ltr" className="tabular-nums text-peach-100/70">
                {activeIndex + 1} / {galleryItems.length}
              </span>
            </div>
            <h2
              id={dialogTitleId}
              className="text-sm sm:text-base font-sans font-bold text-white truncate"
            >
              {activeItem.title}
            </h2>
          </div>

          <form method="dialog" className="shrink-0">
            <button
              type="submit"
              autoFocus
              aria-label={dict.clinicGallery.closeAria}
              className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 text-peach-100 hover:text-white flex items-center justify-center transition"
            >
              <X className="w-5 h-5" />
            </button>
          </form>
        </div>

        <div
          dir="ltr"
          // Horizontal swipe (touch) navigates between gallery items.
          onTouchStart={(e) => {
            const t = e.touches[0];
            touchStartRef.current = { x: t.clientX, y: t.clientY };
          }}
          onTouchEnd={(e) => {
            const start = touchStartRef.current;
            touchStartRef.current = null;
            if (!start) return;
            const t = e.changedTouches[0];
            const dx = t.clientX - start.x;
            const dy = t.clientY - start.y;
            if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) {
              if (dx < 0) showNext();
              else showPrevious();
            }
          }}
          className="relative flex-1 min-h-0 bg-[#0E0B09] flex items-center justify-center px-3 py-4 sm:px-14 sm:py-6 overflow-hidden touch-pan-y"
        >
          <button
            type="button"
            onClick={showPrevious}
            aria-label={dict.clinicGallery.prevAria}
            className="absolute left-2.5 sm:left-4 z-10 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-espresso-900/80 hover:bg-[#B8864B] border border-white/15 text-white flex items-center justify-center shadow-lg backdrop-blur-md transition"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          {isModalOpen &&
            (activeItem.type === 'video' ? (
              <video
                key={activeItem.id}
                src={activeItem.src}
                poster={activeItem.poster}
                controls
                autoPlay
                muted
                loop
                playsInline
                onLoadedMetadata={enforceSilent}
                onVolumeChange={enforceSilent}
                className="max-h-[60dvh] sm:max-h-[64dvh] w-auto max-w-full rounded-2xl shadow-2xl border border-white/10 object-contain"
              />
            ) : (
              <Image
                key={activeItem.id}
                src={activeItem.src}
                alt={`Prof. Dr. Mustafa Özdemir — ${activeItem.title}`}
                width={activeItem.width}
                height={activeItem.height}
                sizes="90vw"
                className="max-h-[60dvh] sm:max-h-[64dvh] w-auto max-w-full rounded-2xl shadow-2xl border border-white/10 object-contain"
              />
            ))}

          <button
            type="button"
            onClick={showNext}
            aria-label={dict.clinicGallery.nextAria}
            className="absolute right-2.5 sm:right-4 z-10 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-espresso-900/80 hover:bg-[#B8864B] border border-white/15 text-white flex items-center justify-center shadow-lg backdrop-blur-md transition"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        <div className="px-4 sm:px-6 py-3.5 bg-espresso-900/95 border-t border-white/10 space-y-3 shrink-0">
          <p className="text-xs text-peach-100/80 leading-relaxed text-center max-w-2xl mx-auto">
            {activeItem.subtitle}
          </p>

          <div className="flex items-center justify-start sm:justify-center gap-2 overflow-x-auto pb-1">
            {galleryItems.map((thumb, idx) => {
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={thumb.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`${thumb.title} ${dict.clinicGallery.jumpToAriaSuffix}`}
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
                    <Image
                      src={thumb.src}
                      alt=""
                      width={thumb.width}
                      height={thumb.height}
                      sizes="96px"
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
