'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { m } from 'motion/react';
import {
  BlogPost,
  BlogPostTranslation,
  SeoMetadata,
  SupportedTranslationLocale,
} from '@/types';
import SeoMetaBox from '@/components/admin/SeoMetaBox';
import ImageUpload from '@/components/admin/ImageUpload';
import SectionContentEditor from '@/components/admin/SectionContentEditor';
import { slugifyTurkish } from '@/utils/slug';
import {
  AlertCircle,
  BookOpen,
  ExternalLink,
  FileText,
  Globe,
  Loader2,
  Plus,
  Tag,
  X,
} from 'lucide-react';

const SUGGESTED_TAGS = [
  'Dermatoloji',
  'Leke Tedavisi',
  'Ben Taraması',
  'Akne Tedavisi',
  'Lazer Tedavileri',
  'Saç Hastalıkları',
];

type BlogModalTab = 'content' | 'seo';
type AdminBlogLang = 'tr' | SupportedTranslationLocale;

const ADMIN_BLOG_LANGS: Array<{ id: AdminBlogLang; label: string }> = [
  { id: 'tr', label: 'Türkçe (Varsayılan)' },
  { id: 'en', label: 'English' },
  { id: 'ar', label: 'العربية (RTL)' },
];

function createEmptyBlogTranslation(): BlogPostTranslation {
  return {
    title: '',
    summary: '',
    htmlContent: '',
    tags: [],
    seo: {
      metaTitle: '',
      metaDescription: '',
      focusKeywords: [],
      noIndex: false,
      schemaType: 'MedicalScholarlyArticle',
    },
  };
}

interface BlogFormModalProps {
  blog: Partial<BlogPost>;
  slugManuallyEdited: boolean;
  saving: boolean;
  modalError: string | null;
  onChange: (updated: Partial<BlogPost>) => void;
  onSlugManualEdit: () => void;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export default function BlogFormModal({
  blog,
  slugManuallyEdited,
  saving,
  modalError,
  onChange,
  onSlugManualEdit,
  onClose,
  onSubmit,
}: BlogFormModalProps) {
  // Snapshot taken when the modal opens, used to warn before discarding edits.
  const [initialSnapshot] = useState(() => JSON.stringify(blog));
  // Only a press that both starts and ends on the backdrop closes the modal
  // (dragging a text selection out of an input must not close it).
  const backdropPressRef = useRef(false);

  const requestClose = useCallback(() => {
    if (saving) return;
    const isDirty = JSON.stringify(blog) !== initialSnapshot;
    if (
      isDirty &&
      !window.confirm(
        'Kaydedilmemiş değişiklikler var. Kapatırsanız bu değişiklikler kaybolacak. Devam edilsin mi?'
      )
    ) {
      return;
    }
    onClose();
  }, [saving, blog, initialSnapshot, onClose]);
  const [modalTab, setModalTab] = useState<BlogModalTab>('content');
  const [activeLang, setActiveLang] = useState<AdminBlogLang>('tr');
  const [tagInput, setTagInput] = useState('');

  const isTranslationMode = activeLang !== 'tr';
  const activeTranslation: BlogPostTranslation = isTranslationMode
    ? blog.translations?.[activeLang] ?? createEmptyBlogTranslation()
    : createEmptyBlogTranslation();

  const updateTranslation = (patch: Partial<BlogPostTranslation>) => {
    if (activeLang === 'tr') return;
    const currentMap = blog.translations ?? {};
    const current = currentMap[activeLang] ?? createEmptyBlogTranslation();
    onChange({
      ...blog,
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
    : blog.title || '';
  const activeSummary = isTranslationMode
    ? activeTranslation.summary
    : blog.summary || '';
  const activeHtml = isTranslationMode
    ? activeTranslation.htmlContent
    : blog.htmlContent || '';
  const currentTags = isTranslationMode
    ? activeTranslation.tags || []
    : blog.tags || [];
  const activeSeo: SeoMetadata = isTranslationMode
    ? activeTranslation.seo || {
        metaTitle: '',
        metaDescription: '',
        focusKeywords: [],
        noIndex: false,
        schemaType: 'MedicalScholarlyArticle',
      }
    : blog.seo || {
        metaTitle: '',
        metaDescription: '',
        focusKeywords: [],
        noIndex: false,
        schemaType: 'MedicalScholarlyArticle',
      };

  const addTag = (raw: string) => {
    const cleaned = raw.trim().replace(/^#+/, '').trim();
    if (!cleaned) return;
    const exists = currentTags.some(
      (t) => t.trim().toLowerCase() === cleaned.toLowerCase()
    );
    if (!exists) {
      const updatedTags = [...currentTags, cleaned];
      if (isTranslationMode) {
        updateTranslation({ tags: updatedTags });
      } else {
        onChange({ ...blog, tags: updatedTags });
      }
    }
    setTagInput('');
  };

  const removeTag = (tagToRemove: string) => {
    const updatedTags = currentTags.filter((t) => t !== tagToRemove);
    if (isTranslationMode) {
      updateTranslation({ tags: updatedTags });
    } else {
      onChange({
        ...blog,
        tags: updatedTags,
      });
    }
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
        blog.id ? `Düzenle: ${blog.title || 'Makale'}` : 'Yeni Makale Yaz'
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
          if (!blog.title?.trim() || !blog.slug?.trim() || !blog.summary?.trim()) {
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
                <BookOpen className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h2 className="text-base sm:text-lg font-heading font-bold tracking-tight text-slate-900 truncate">
                  {blog.id
                    ? `Düzenle: ${blog.title || 'Makale'}`
                    : 'Yeni Makale Yaz'}
                </h2>
                <p className="text-xs text-slate-500 truncate">
                  İçerik, konu etiketleri, kapak görseli ve Google SEO önizlemesi
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {blog.id && blog.slug && (
                <Link
                  href={`/blog/${blog.slug}`}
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

          {/* 2-Tab Navigation with Sliding Pill */}
          <div className="inline-flex items-center bg-slate-100 p-1 rounded-xl text-xs">
            {(
              [
                {
                  id: 'content',
                  label: 'İçerik & Görsel',
                  icon: FileText,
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
                      layoutId="blogModalTab"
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
              {ADMIN_BLOG_LANGS.map((lang) => {
                const isSelected = activeLang === lang.id;
                const hasContent =
                  lang.id === 'tr'
                    ? Boolean(blog.title?.trim())
                    : Boolean(blog.translations?.[lang.id]?.title?.trim());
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
                    Makale Başlığı ({activeLang.toUpperCase()}){' '}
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
                          ...blog,
                          title: nextTitle,
                          slug: slugManuallyEdited
                            ? blog.slug
                            : slugifyTurkish(nextTitle),
                        });
                      }
                    }}
                    placeholder={
                      activeLang === 'en'
                        ? 'e.g. Sunspots and Melasma Prevention'
                        : activeLang === 'ar'
                          ? 'مثال: الوقاية من تصبغات الشمس والكلف'
                          : 'Örn: Güneş Lekeleri ve Melazmadan Korunma'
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
                    value={blog.slug || ''}
                    onChange={(e) => {
                      onSlugManualEdit();
                      onChange({
                        ...blog,
                        slug: slugifyTurkish(e.target.value, false),
                      });
                    }}
                    onBlur={() => {
                      if (blog.slug) {
                        onChange({
                          ...blog,
                          slug: slugifyTurkish(blog.slug, true),
                        });
                      }
                    }}
                    placeholder="gunes-lekeleri-ve-melazma"
                    className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex-1 min-w-[200px]">
                  <label className="block font-semibold text-slate-700 mb-1">
                    Yazar
                  </label>
                  <input
                    type="text"
                    value={blog.author || ''}
                    onChange={(e) =>
                      onChange({
                        ...blog,
                        author: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="pt-5">
                  <button
                    type="button"
                    onClick={() =>
                      onChange({
                        ...blog,
                        isPublished: !blog.isPublished,
                      })
                    }
                    className="inline-flex items-center gap-2.5 focus:outline-none"
                  >
                    <span
                      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ${
                        blog.isPublished ? 'bg-emerald-600' : 'bg-slate-300'
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition duration-200 ${
                          blog.isPublished ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </span>
                    <span className="font-semibold text-slate-700 text-xs">
                      {blog.isPublished ? 'Yayında (Aktif)' : 'Taslak (Gizli)'}
                    </span>
                  </button>
                </div>
              </div>

              <ImageUpload
                label="Makale Kapak Görseli"
                description="Blog listesinde ve makale detay sayfasında gösterilecek kapak görseli"
                folder="blogs"
                value={blog.coverImageUrl || ''}
                onChange={(url) => onChange({ ...blog, coverImageUrl: url })}
              />

              {/* Konu Etiketleri (Tags) */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="blog-tag-input"
                    className="inline-flex items-center gap-1.5 font-semibold text-slate-700"
                  >
                    <Tag className="w-3.5 h-3.5 text-amber-600" />
                    <span>Konu Etiketleri</span>
                  </label>
                  <span className="text-[11px] text-slate-400">
                    İlk etiket makale kartında rozet olarak gösterilir
                  </span>
                </div>

                {currentTags.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    {currentTags.map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200/80 text-amber-900 text-xs font-semibold"
                      >
                        <span>#{tag}</span>
                        <button
                          type="button"
                          onClick={() => removeTag(tag)}
                          aria-label={`${tag} etiketini kaldır`}
                          className="text-amber-700 hover:text-rose-600 transition"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}

                <div className="flex items-center gap-2">
                  <input
                    id="blog-tag-input"
                    type="text"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ',') {
                        e.preventDefault();
                        addTag(tagInput);
                      }
                    }}
                    placeholder="Etiket yazıp Enter'a basın (ör. Leke Tedavisi)"
                    className="flex-1 px-3.5 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                  />
                  <button
                    type="button"
                    onClick={() => addTag(tagInput)}
                    disabled={!tagInput.trim()}
                    className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-50 text-slate-700 font-semibold text-xs transition shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Ekle</span>
                  </button>
                </div>

                {SUGGESTED_TAGS.some(
                  (s) =>
                    !currentTags.some(
                      (t) => t.trim().toLowerCase() === s.toLowerCase()
                    )
                ) && (
                  <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                    <span className="text-[11px] text-slate-400 mr-1">
                      Önerilen:
                    </span>
                    {SUGGESTED_TAGS.filter(
                      (s) =>
                        !currentTags.some(
                          (t) => t.trim().toLowerCase() === s.toLowerCase()
                        )
                    ).map((suggested) => (
                      <button
                        key={suggested}
                        type="button"
                        onClick={() => addTag(suggested)}
                        className="px-2.5 py-0.5 rounded-full bg-slate-100 hover:bg-amber-50 border border-slate-200 hover:border-amber-300 text-slate-600 hover:text-amber-800 text-[11px] font-medium transition"
                      >
                        + {suggested}
                      </button>
                    ))}
                  </div>
                )}
              </div>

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
                        ...blog,
                        summary: e.target.value,
                      });
                    }
                  }}
                  placeholder={
                    isTranslationMode
                      ? `${activeLang.toUpperCase()} kısa özet...`
                      : 'Makale kartlarında gösterilecek kısa özet...'
                  }
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 resize-none"
                />
              </div>

              <SectionContentEditor
                key={`blog-editor-${activeLang}`}
                label={`Makale İçeriği (${activeLang.toUpperCase()})`}
                value={activeHtml}
                onChange={(html) => {
                  if (isTranslationMode) {
                    updateTranslation({ htmlContent: html });
                  } else {
                    onChange({
                      ...blog,
                      htmlContent: html,
                    });
                  }
                }}
              />
            </div>
          )}

          {modalTab === 'seo' && (
            <SeoMetaBox
              key={`blog-seo-${activeLang}`}
              seo={activeSeo}
              slug={
                isTranslationMode
                  ? `${activeLang}/blog/${blog.slug || ''}`
                  : `blog/${blog.slug || ''}`
              }
              defaultTitle={activeTitle || blog.title || ''}
              onChange={(seo: SeoMetadata) => {
                if (isTranslationMode) {
                  updateTranslation({ seo });
                } else {
                  onChange({ ...blog, seo });
                }
              }}
            />
          )}
        </div>

        {/* Sticky Footer */}
        <div className="px-6 py-4 bg-white border-t border-slate-200/80 shrink-0 flex flex-wrap items-center justify-between gap-3">
          <div className="text-[11px] text-slate-500 font-medium tabular-nums flex items-center gap-2">
            <span>
              [{activeLang.toUpperCase()}] SEO Başlığı:{' '}
              {(activeSeo.metaTitle || activeTitle).length}/60 karakter
            </span>
            <span>•</span>
            <span>{currentTags.length} Etiket</span>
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
              <span>{saving ? 'Kaydediliyor...' : 'Makaleyi Kaydet'}</span>
            </button>
          </div>
        </div>
      </m.form>
    </m.div>,
    document.body
  );
}
