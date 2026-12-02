'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { m } from 'motion/react';
import {
  Category,
  FaqItem,
  SeoMetadata,
  SupportedTranslationLocale,
  Treatment,
  TreatmentTranslation,
} from '@/types';
import SeoMetaBox from '@/components/admin/SeoMetaBox';
import FaqListEditor from '@/components/admin/FaqListEditor';
import ImageUpload from '@/components/admin/ImageUpload';
import SectionContentEditor from '@/components/admin/SectionContentEditor';
import { slugifyTurkish } from '@/utils/slug';
import {
  AlertCircle,
  ExternalLink,
  FileText,
  Globe,
  HelpCircle,
  Loader2,
  Stethoscope,
  X,
} from 'lucide-react';

type ModalTab = 'content' | 'faqs' | 'seo';
type AdminContentLang = 'tr' | SupportedTranslationLocale;

const ADMIN_LANG_OPTIONS: Array<{
  id: AdminContentLang;
  label: string;
  shortLabel: string;
}> = [
  { id: 'tr', label: 'Türkçe (Varsayılan)', shortLabel: 'TR' },
  { id: 'en', label: 'English', shortLabel: 'EN' },
  { id: 'ar', label: 'العربية (RTL)', shortLabel: 'AR' },
];

function createEmptyTreatmentTranslation(
  fallbackMetaTitle = ''
): TreatmentTranslation {
  return {
    title: '',
    summary: '',
    htmlContent: '',
    faqs: [],
    seo: {
      metaTitle: fallbackMetaTitle,
      metaDescription: '',
      focusKeywords: [],
      noIndex: false,
      schemaType: 'MedicalWebPage',
    },
  };
}

interface TreatmentFormModalProps {
  treatment: Partial<Treatment>;
  categories: Category[];
  maxOrder: number;
  slugManuallyEdited: boolean;
  saving: boolean;
  modalError: string | null;
  onChange: (updated: Partial<Treatment>) => void;
  onSlugManualEdit: () => void;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export default function TreatmentFormModal({
  treatment,
  categories,
  maxOrder,
  slugManuallyEdited,
  saving,
  modalError,
  onChange,
  onSlugManualEdit,
  onClose,
  onSubmit,
}: TreatmentFormModalProps) {
  // Snapshot taken when the modal opens, used to warn before discarding edits.
  const [initialSnapshot] = useState(() => JSON.stringify(treatment));
  // Only a press that both starts and ends on the backdrop closes the modal
  // (dragging a text selection out of an input must not close it).
  const backdropPressRef = useRef(false);

  const requestClose = useCallback(() => {
    if (saving) return;
    const isDirty = JSON.stringify(treatment) !== initialSnapshot;
    if (
      isDirty &&
      !window.confirm(
        'Kaydedilmemiş değişiklikler var. Kapatırsanız bu değişiklikler kaybolacak. Devam edilsin mi?'
      )
    ) {
      return;
    }
    onClose();
  }, [saving, treatment, initialSnapshot, onClose]);
  const [modalTab, setModalTab] = useState<ModalTab>('content');
  const [activeLang, setActiveLang] = useState<AdminContentLang>('tr');
  const [orderWarning, setOrderWarning] = useState<string | null>(null);

  const isTranslationMode = activeLang !== 'tr';
  const activeTranslation: TreatmentTranslation = isTranslationMode
    ? treatment.translations?.[activeLang] ?? createEmptyTreatmentTranslation()
    : createEmptyTreatmentTranslation();

  const updateTranslation = (patch: Partial<TreatmentTranslation>) => {
    if (activeLang === 'tr') return;
    const currentMap = treatment.translations ?? {};
    const current = currentMap[activeLang] ?? createEmptyTreatmentTranslation();
    onChange({
      ...treatment,
      translations: {
        ...currentMap,
        [activeLang]: {
          ...current,
          ...patch,
        },
      },
    });
  };

  const activeTitle = isTranslationMode
    ? activeTranslation.title
    : treatment.title || '';
  const activeSummary = isTranslationMode
    ? activeTranslation.summary
    : treatment.summary || '';
  const activeHtml = isTranslationMode
    ? activeTranslation.htmlContent
    : treatment.htmlContent || '';
  const activeFaqs = isTranslationMode
    ? activeTranslation.faqs || []
    : treatment.faqs || [];
  const activeSeo: SeoMetadata = isTranslationMode
    ? activeTranslation.seo || {
        metaTitle: '',
        metaDescription: '',
        focusKeywords: [],
        noIndex: false,
        schemaType: 'MedicalWebPage',
      }
    : treatment.seo || {
        metaTitle: '',
        metaDescription: '',
        focusKeywords: [],
        noIndex: false,
        schemaType: 'MedicalWebPage',
      };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        requestClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [requestClose]);

  // Portal to <body> so the overlay covers the admin sidebar and header too.
  return createPortal(
    <m.div
      role="dialog"
      aria-modal="true"
      aria-label={
        treatment.id
          ? `Düzenle: ${treatment.title || 'Tedavi'}`
          : 'Yeni Tedavi Ekle'
      }
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.18 }}
      onMouseDown={(e) => {
        backdropPressRef.current = e.target === e.currentTarget;
      }}
      onClick={(e) => {
        if (backdropPressRef.current && e.target === e.currentTarget) {
          requestClose();
        }
        backdropPressRef.current = false;
      }}
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5"
    >
      <m.form
        initial={{ opacity: 0, scale: 0.97, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        onClick={(e) => e.stopPropagation()}
        onSubmit={(e) => {
          if (saving) {
            e.preventDefault();
            return;
          }
          if (!treatment.title?.trim() || !treatment.slug?.trim() || !treatment.summary?.trim()) {
            setModalTab('content');
          }
          onSubmit(e);
        }}
        className="bg-white rounded-3xl max-w-4xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-slate-200/90 overflow-hidden"
      >
        {/* Sticky Header */}
        <div className="px-6 py-4 bg-white border-b border-slate-200/80 shrink-0 space-y-3.5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="p-2.5 bg-amber-50 text-amber-700 rounded-xl shrink-0">
                <Stethoscope className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h2 className="text-base sm:text-lg font-heading font-bold tracking-tight text-slate-900 truncate">
                  {treatment.id
                    ? `Düzenle: ${treatment.title || 'Tedavi'}`
                    : 'Yeni Tedavi Ekle'}
                </h2>
                <p className="text-xs text-slate-500 truncate">
                  İçerik, Sıkça Sorulan Sorular ve Google SEO önizlemesi
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {treatment.id && treatment.slug && (
                <Link
                  href={`/${treatment.slug}`}
                  target="_blank"
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold transition"
                >
                  <span>Canlıda Gör</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </Link>
              )}
              <button
                type="button"
                onClick={requestClose}
                className="p-2 text-slate-400 hover:text-slate-700 rounded-xl hover:bg-slate-100 transition"
                aria-label="Kapat"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* 3-Tab Navigation with Sliding Pill */}
          <div className="inline-flex items-center bg-slate-100 p-1 rounded-xl text-xs">
            {(
              [
                {
                  id: 'content',
                  label: 'İçerik & Görsel',
                  icon: FileText,
                },
                {
                  id: 'faqs',
                  label: `SSS (${activeFaqs.length})`,
                  icon: HelpCircle,
                },
                {
                  id: 'seo',
                  label: 'SEO & Google Önizleme',
                  icon: Globe,
                },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const isActive = modalTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setModalTab(tab.id)}
                  className={`relative inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg font-semibold transition-colors ${
                    isActive
                      ? 'text-slate-900'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {isActive && (
                    <m.div
                      layoutId="treatmentModalTab"
                      transition={{
                        type: 'spring',
                        stiffness: 420,
                        damping: 32,
                      }}
                      className="absolute inset-0 rounded-lg bg-white shadow-xs"
                    />
                  )}
                  <Icon className="relative z-10 w-3.5 h-3.5" />
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Language Switcher Bar (TR | EN | AR) */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="inline-flex items-center gap-1 bg-amber-50/70 border border-amber-200/80 p-1 rounded-xl text-xs">
              {ADMIN_LANG_OPTIONS.map((lang) => {
                const isSelected = activeLang === lang.id;
                const hasContent =
                  lang.id === 'tr'
                    ? Boolean(treatment.title?.trim())
                    : Boolean(treatment.translations?.[lang.id]?.title?.trim());
                return (
                  <button
                    key={lang.id}
                    type="button"
                    onClick={() => setActiveLang(lang.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg font-semibold transition ${
                      isSelected
                        ? 'bg-slate-900 text-white shadow-xs'
                        : 'text-slate-700 hover:bg-white'
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        hasContent ? 'bg-emerald-500' : 'bg-slate-300'
                      }`}
                    />
                    <span>{lang.label}</span>
                  </button>
                );
              })}
            </div>
            {isTranslationMode && (
              <span className="text-[11px] text-amber-800 font-medium">
                Boş bırakılan alanlarda Türkçe varsayılan içerik gösterilir.
              </span>
            )}
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5 text-xs bg-slate-50/50">
          {modalError && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl flex items-center gap-2 text-xs font-medium">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{modalError}</span>
            </div>
          )}

          {modalTab === 'content' && (
            <div className="space-y-5 bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/80 shadow-2xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Tedavi Başlığı ({activeLang.toUpperCase()}){' '}
                    {!isTranslationMode && (
                      <span className="text-rose-500">*</span>
                    )}
                  </label>
                  <input
                    type="text"
                    required={!isTranslationMode}
                    dir={activeLang === 'ar' ? 'rtl' : 'ltr'}
                    value={activeTitle}
                    onChange={(e) => {
                      const nextTitle = e.target.value;
                      if (isTranslationMode) {
                        updateTranslation({ title: nextTitle });
                      } else {
                        onChange({
                          ...treatment,
                          title: nextTitle,
                          slug: slugManuallyEdited
                            ? treatment.slug
                            : slugifyTurkish(nextTitle),
                        });
                      }
                    }}
                    placeholder={
                      activeLang === 'en'
                        ? 'e.g. Laser Pigmentation Treatment'
                        : activeLang === 'ar'
                          ? 'مثال: علاج التصبغات بالليزر'
                          : 'Örn: Lazerle Leke Tedavisi'
                    }
                    className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    URL Bağlantısı (Slug — Ortak){' '}
                    <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={treatment.slug || ''}
                    onChange={(e) => {
                      onSlugManualEdit();
                      onChange({
                        ...treatment,
                        slug: slugifyTurkish(e.target.value, false),
                      });
                    }}
                    onBlur={() => {
                      if (treatment.slug) {
                        onChange({
                          ...treatment,
                          slug: slugifyTurkish(treatment.slug, true),
                        });
                      }
                    }}
                    placeholder="lazerle-leke-tedavisi"
                    className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-start">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Uzmanlık Kategorisi
                  </label>
                  <select
                    value={treatment.categorySlug || 'dermatoloji'}
                    onChange={(e) => {
                      const nextCatSlug = e.target.value;
                      const selected = categories.find(
                        (c) => c.slug === nextCatSlug
                      );
                      onChange({
                        ...treatment,
                        categorySlug: nextCatSlug,
                        categoryId: selected?.id || '',
                      });
                    }}
                    className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.slug}>
                        {c.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block font-semibold text-slate-700">
                      Gösterim Sırası
                    </label>
                    <span className="text-[11px] font-medium text-slate-400 tabular-nums">
                      1 – {maxOrder} arası
                    </span>
                  </div>
                  <input
                    type="number"
                    min={1}
                    max={maxOrder}
                    value={treatment.displayOrder || 1}
                    onChange={(e) => {
                      const raw = parseInt(e.target.value, 10);
                      if (Number.isNaN(raw)) {
                        setOrderWarning(null);
                        onChange({
                          ...treatment,
                          displayOrder: 1,
                        });
                        return;
                      }

                      if (raw > maxOrder) {
                        setOrderWarning(
                          `En fazla ${maxOrder}. sıra seçilebilir; ${maxOrder} olarak ayarlandı.`
                        );
                        onChange({
                          ...treatment,
                          displayOrder: maxOrder,
                        });
                      } else if (raw < 1) {
                        setOrderWarning('En az 1 olabilir.');
                        onChange({
                          ...treatment,
                          displayOrder: 1,
                        });
                      } else {
                        setOrderWarning(null);
                        onChange({
                          ...treatment,
                          displayOrder: raw,
                        });
                      }
                    }}
                    className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none tabular-nums"
                  />
                  {orderWarning && (
                    <p className="mt-1.5 text-[11px] font-medium text-amber-700 bg-amber-50 border border-amber-200/80 rounded-lg px-2.5 py-1 leading-snug">
                      {orderWarning}
                    </p>
                  )}
                </div>

                <div className="sm:pt-8">
                  <button
                    type="button"
                    onClick={() =>
                      onChange({
                        ...treatment,
                        isPublished: !treatment.isPublished,
                      })
                    }
                    className="inline-flex items-center gap-2.5 focus:outline-none"
                  >
                    <span
                      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ${
                        treatment.isPublished ? 'bg-emerald-600' : 'bg-slate-300'
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition duration-200 ${
                          treatment.isPublished
                            ? 'translate-x-5'
                            : 'translate-x-0'
                        }`}
                      />
                    </span>
                    <span className="font-semibold text-slate-700 text-xs">
                      {treatment.isPublished
                        ? 'Yayında (Aktif)'
                        : 'Taslak (Gizli)'}
                    </span>
                  </button>
                </div>
              </div>

              <ImageUpload
                label="Tedavi Kapak Görseli"
                description="Tedavi kartlarında ve detay sayfasında gösterilecek ana görsel"
                folder="treatments"
                value={treatment.coverImageUrl || ''}
                onChange={(url) =>
                  onChange({
                    ...treatment,
                    coverImageUrl: url,
                  })
                }
              />

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Kısa Özet ({activeLang.toUpperCase()}){' '}
                  {!isTranslationMode && (
                    <span className="text-rose-500">*</span>
                  )}
                </label>
                <textarea
                  rows={2}
                  required={!isTranslationMode}
                  dir={activeLang === 'ar' ? 'rtl' : 'ltr'}
                  value={activeSummary}
                  onChange={(e) => {
                    if (isTranslationMode) {
                      updateTranslation({ summary: e.target.value });
                    } else {
                      onChange({
                        ...treatment,
                        summary: e.target.value,
                      });
                    }
                  }}
                  placeholder={
                    isTranslationMode
                      ? `${activeLang.toUpperCase()} özet açıklama...`
                      : 'Sayfa başlığının hemen altında gösterilecek 1-2 cümlelik özet bilgi...'
                  }
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 resize-none"
                />
              </div>

              <SectionContentEditor
                key={`treatment-editor-${activeLang}`}
                label={`Tedavi Detay İçeriği (${activeLang.toUpperCase()})`}
                value={activeHtml}
                onChange={(html) => {
                  if (isTranslationMode) {
                    updateTranslation({ htmlContent: html });
                  } else {
                    onChange({
                      ...treatment,
                      htmlContent: html,
                    });
                  }
                }}
              />
            </div>
          )}

          {modalTab === 'faqs' && (
            <FaqListEditor
              key={`treatment-faqs-${activeLang}`}
              faqs={activeFaqs}
              onChange={(faqs: FaqItem[]) => {
                if (isTranslationMode) {
                  updateTranslation({ faqs });
                } else {
                  onChange({ ...treatment, faqs });
                }
              }}
            />
          )}

          {modalTab === 'seo' && (
            <SeoMetaBox
              key={`treatment-seo-${activeLang}`}
              seo={activeSeo}
              slug={
                isTranslationMode
                  ? `${activeLang}/${treatment.slug || ''}`
                  : treatment.slug || ''
              }
              defaultTitle={activeTitle || treatment.title || ''}
              onChange={(seo: SeoMetadata) => {
                if (isTranslationMode) {
                  updateTranslation({ seo });
                } else {
                  onChange({ ...treatment, seo });
                }
              }}
            />
          )}
        </div>

        {/* Sticky Footer */}
        <div className="px-6 py-4 bg-white border-t border-slate-200/80 shrink-0 flex flex-wrap items-center justify-between gap-3">
          <div className="text-[11px] text-slate-500 font-medium tabular-nums">
            [{activeLang.toUpperCase()}] {activeFaqs.length} SSS Sorusu • SEO
            Başlığı: {(activeSeo.metaTitle || activeTitle).length}/60 karakter
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={requestClose}
              className="px-5 py-2.5 border border-slate-300 text-slate-700 hover:bg-slate-50 rounded-xl text-xs font-semibold transition"
            >
              İptal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-amber-700 hover:bg-amber-800 disabled:opacity-50 text-white rounded-xl text-xs font-semibold shadow-sm transition"
            >
              {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>{saving ? 'Kaydediliyor...' : 'Tedaviyi Kaydet'}</span>
            </button>
          </div>
        </div>
      </m.form>
    </m.div>,
    document.body
  );
}
