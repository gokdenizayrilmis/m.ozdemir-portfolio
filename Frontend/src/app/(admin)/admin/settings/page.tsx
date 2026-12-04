'use client';

import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { AnimatePresence, m } from 'motion/react';
import { authService, settingsService } from '@/services';
import { SiteSettings, SiteSettingsTranslation, SupportedTranslationLocale } from '@/types';
import { SETTINGS_SUB_ITEMS } from '@/components/admin/AdminSidebar';
import { useAdminToast } from '@/components/admin/AdminToast';
import AdminLoadError from '@/components/admin/AdminLoadError';
import { isAllowedMapsEmbedUrl } from '@/utils/maps';
import {
  Save,
  Loader2,
  CheckCircle2,
  KeyRound,
  AlertCircle,
  MapPin,
  BarChart3,
  ShieldCheck,
} from 'lucide-react';

function AdminSettingsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showToast } = useAdminToast();
  const activeTab = searchParams.get('tab') || 'contact';

  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [activeSettingsLang, setActiveSettingsLang] = useState<
    'tr' | SupportedTranslationLocale
  >('tr');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Password Change State
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [changingPassword, setChangingPassword] = useState(false);
  const [passwordStatus, setPasswordStatus] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const [loadError, setLoadError] = useState(false);

  // Strict load: on failure we show an error instead of placeholder settings,
  // otherwise "Save" would overwrite the real clinic settings with defaults.
  const loadSettings = async () => {
    setLoading(true);
    const data = await settingsService.getSettingsStrict();
    if (data) setSettings(data);
    setLoadError(!data);
    setLoading(false);
  };

  useEffect(() => {
    loadSettings();
  }, []);

  const handleTabChange = (tab: string) => {
    router.replace(`/admin/settings?tab=${tab}`, { scroll: false });
  };

  const updateSettingsTranslation = (
    lang: SupportedTranslationLocale,
    patch: Partial<SiteSettingsTranslation>
  ) => {
    if (!settings) return;
    const currentMap = settings.translations ?? {};
    const current = currentMap[lang] ?? {
      clinicName: '',
      workingHours: '',
      legalNotice: '',
    };
    setSettings({
      ...settings,
      translations: {
        ...currentMap,
        [lang]: {
          ...current,
          ...patch,
        },
      },
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;

    setSaving(true);
    const res = await settingsService.updateSettings(settings);
    setSaving(false);

    if (res.isSuccess) {
      showToast(
        'Klinik ayarları kaydedildi ve önbellek yenilendi.',
        'success'
      );
    } else {
      showToast(res.message || 'Ayarlar kaydedilemedi.', 'error');
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordStatus(null);

    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordStatus({
        type: 'error',
        message: 'Lütfen tüm şifre alanlarını doldurunuz.',
      });
      return;
    }

    if (newPassword.length < 12) {
      setPasswordStatus({
        type: 'error',
        message: 'Yeni şifre en az 12 karakter olmalıdır.',
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordStatus({
        type: 'error',
        message: 'Yeni şifre ve tekrar alanı birbiriyle eşleşmiyor.',
      });
      return;
    }

    setChangingPassword(true);
    const res = await authService.changePassword({
      currentPassword,
      newPassword,
    });
    setChangingPassword(false);

    if (res.isSuccess) {
      showToast(
        'Şifreniz güncellendi. Giriş sayfasına yönlendiriliyorsunuz...',
        'success'
      );
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setTimeout(() => {
        router.replace('/admin/login');
      }, 2000);
    } else {
      setPasswordStatus({
        type: 'error',
        message: res.message || 'Şifre değiştirilirken bir hata oluştu.',
      });
      showToast(res.message || 'Şifre değiştirilemedi.', 'error');
    }
  };

  if (!loading && loadError) {
    return (
      <div className="max-w-5xl">
        <AdminLoadError title="Klinik ayarları yüklenemedi" onRetry={loadSettings} />
      </div>
    );
  }

  if (loading || !settings) {
    return (
      <div className="p-12 text-center text-slate-400 flex items-center justify-center gap-2 text-xs">
        <Loader2 className="w-4 h-4 animate-spin" />
        <span>Klinik ayarları yükleniyor...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header + Segmented Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-widest text-amber-600">
            Genel Klinik Yapılandırması
          </span>
          <h1 className="text-2xl sm:text-3xl font-heading font-bold tracking-tight text-slate-900 mt-1">
            Klinik &amp; İletişim Ayarları
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Telefon numaraları, WhatsApp randevu hattı, konum, GTM/GA4
            analitikleri ve yönetici güvenliği
          </p>
        </div>

        {/* Animated Segmented Tabs (layoutId) synced with URL ?tab=... and Sidebar */}
        <div className="inline-flex items-center bg-white p-1 rounded-xl border border-slate-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.04)] text-xs">
          {SETTINGS_SUB_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.tab;
            return (
              <button
                key={item.tab}
                type="button"
                onClick={() => handleTabChange(item.tab)}
                className={`relative inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg font-semibold transition-colors ${
                  isActive
                    ? 'text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {isActive && (
                  <m.div
                    layoutId="settingsTabPill"
                    transition={{
                      type: 'spring',
                      stiffness: 420,
                      damping: 32,
                    }}
                    className="absolute inset-0 rounded-lg bg-slate-900 shadow-xs"
                  />
                )}
                <Icon className="relative z-10 w-3.5 h-3.5" />
                <span className="relative z-10">{item.title}</span>
              </button>
            );
          })}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <m.div
          key={activeTab}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
        >
      {/* TAB 1: İLETİŞİM & KONUM */}
      {activeTab === 'contact' && (
        <form onSubmit={handleSave} className="space-y-6 text-xs">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-7 shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-5">
            <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3.5">
              <div className="p-2 rounded-xl bg-amber-50 text-amber-700">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-heading font-bold tracking-tight text-slate-900 text-base">
                  İletişim, Adres ve Konum Bilgileri
                </h3>
                <p className="text-[11px] text-slate-500">
                  Sitedeki tüm telefon/WhatsApp butonları ve iletişim haritası
                  bu alanlardan beslenir
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block font-semibold text-slate-700">
                    Klinik Adı ({activeSettingsLang.toUpperCase()})
                  </label>
                  <div className="inline-flex items-center gap-1 bg-slate-100 p-0.5 rounded-lg text-[10px] font-bold">
                    {(['tr', 'en', 'ar'] as const).map((lang) => (
                      <button
                        key={lang}
                        type="button"
                        onClick={() => setActiveSettingsLang(lang)}
                        className={`px-2 py-0.5 rounded-md transition ${
                          activeSettingsLang === lang
                            ? 'bg-slate-900 text-white'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {lang.toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>
                <input
                  type="text"
                  dir={activeSettingsLang === 'ar' ? 'rtl' : 'ltr'}
                  value={
                    activeSettingsLang === 'tr'
                      ? settings.clinicName
                      : settings.translations?.[activeSettingsLang]?.clinicName ||
                        ''
                  }
                  onChange={(e) => {
                    if (activeSettingsLang === 'tr') {
                      setSettings({ ...settings, clinicName: e.target.value });
                    } else {
                      updateSettingsTranslation(activeSettingsLang, {
                        clinicName: e.target.value,
                      });
                    }
                  }}
                  placeholder={
                    activeSettingsLang === 'tr'
                      ? ''
                      : `${activeSettingsLang.toUpperCase()} klinik adı (opsiyonel)`
                  }
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  WhatsApp Numarası (Ülke kodu ile)
                </label>
                <input
                  type="text"
                  value={settings.whatsAppNumber}
                  onChange={(e) =>
                    setSettings({ ...settings, whatsAppNumber: e.target.value })
                  }
                  placeholder="905522656436"
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Birincil Telefon (Bizi Arayın Butonu)
                </label>
                <input
                  type="text"
                  value={settings.phoneNumbers?.[0] || ''}
                  onChange={(e) => {
                    const phones = [...(settings.phoneNumbers || [])];
                    phones[0] = e.target.value;
                    setSettings({ ...settings, phoneNumbers: phones });
                  }}
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  İkincil Telefon (Klinik Santral)
                </label>
                <input
                  type="text"
                  value={settings.phoneNumbers?.[1] || ''}
                  onChange={(e) => {
                    const phones = [...(settings.phoneNumbers || [])];
                    phones[1] = e.target.value;
                    setSettings({ ...settings, phoneNumbers: phones });
                  }}
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  E-Posta Adresi
                </label>
                <input
                  type="email"
                  value={settings.email || ''}
                  onChange={(e) =>
                    setSettings({ ...settings, email: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Çalışma Saatleri ({activeSettingsLang.toUpperCase()})
                </label>
                <input
                  type="text"
                  dir={activeSettingsLang === 'ar' ? 'rtl' : 'ltr'}
                  value={
                    activeSettingsLang === 'tr'
                      ? settings.workingHours || ''
                      : settings.translations?.[activeSettingsLang]
                          ?.workingHours || ''
                  }
                  onChange={(e) => {
                    if (activeSettingsLang === 'tr') {
                      setSettings({ ...settings, workingHours: e.target.value });
                    } else {
                      updateSettingsTranslation(activeSettingsLang, {
                        workingHours: e.target.value,
                      });
                    }
                  }}
                  placeholder={
                    activeSettingsLang === 'en'
                      ? 'Monday - Saturday: 10:00 - 17:00'
                      : activeSettingsLang === 'ar'
                        ? 'الاثنين - السبت: 10:00 - 17:00'
                        : 'Pazartesi - Cumartesi: 10:00 - 17:00'
                  }
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Klinik Adresi
              </label>
              <textarea
                rows={2}
                value={settings.address}
                onChange={(e) =>
                  setSettings({ ...settings, address: e.target.value })
                }
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 resize-none"
              />
            </div>

            <div className="space-y-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Google Maps Embed URL
                </label>
                <input
                  type="text"
                  value={settings.googleMapsEmbedUrl}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      googleMapsEmbedUrl: e.target.value,
                    })
                  }
                  className="w-full px-3.5 py-2.5 text-xs font-mono bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                />
              </div>

              {/* Live Map Preview: only Google Maps embed URLs (the API rejects others too). */}
              {settings.googleMapsEmbedUrl &&
                !isAllowedMapsEmbedUrl(settings.googleMapsEmbedUrl) && (
                  <p className="text-[11px] text-rose-600 font-medium">
                    Yalnızca Google Haritalar &quot;Haritayı yerleştir&quot; bağlantısı
                    (https://www.google.com/maps/embed?pb=...) kabul edilir.
                  </p>
                )}
              {isAllowedMapsEmbedUrl(settings.googleMapsEmbedUrl) && (
                <div className="rounded-xl overflow-hidden border border-slate-200 bg-slate-50 h-48">
                  <iframe
                    src={settings.googleMapsEmbedUrl}
                    width="100%"
                    height="100%"
                    style={{ border: 0 }}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    title="Klinik Harita Önizlemesi"
                  />
                </div>
              )}
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="px-7 py-3 bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white rounded-xl font-semibold text-xs sm:text-sm shadow-sm transition flex items-center gap-2"
            >
              {saving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-amber-400" />
                  <span>Kaydediliyor...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 text-amber-400" />
                  <span>Değişiklikleri Kaydet</span>
                </>
              )}
            </button>
          </div>
        </form>
      )}

      {/* TAB 2: ANALİTİK & SEO */}
      {activeTab === 'analytics' && (
        <form onSubmit={handleSave} className="space-y-6 text-xs">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-7 shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-5">
            <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3.5">
              <div className="p-2 rounded-xl bg-amber-50 text-amber-700">
                <BarChart3 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-heading font-bold tracking-tight text-slate-900 text-base">
                  Google Analytics, GTM &amp; Yasal Bilgilendirme
                </h3>
                <p className="text-[11px] text-slate-500">
                  Google Ads dönüşüm izleme kimlikleri ve site altı yasal
                  bilgilendirme metni
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Google Tag Manager (GTM) ID
                </label>
                <input
                  type="text"
                  placeholder="GTM-XXXXXXX"
                  value={settings.googleTagManagerId || ''}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      googleTagManagerId: e.target.value,
                    })
                  }
                  className="w-full px-3.5 py-2.5 text-sm font-mono bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Google Analytics 4 (GA4) ID
                </label>
                <input
                  type="text"
                  placeholder="G-XXXXXXXXXX"
                  value={settings.googleAnalyticsId || ''}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      googleAnalyticsId: e.target.value,
                    })
                  }
                  className="w-full px-3.5 py-2.5 text-sm font-mono bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                />
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200/80 flex items-start gap-2.5 text-[11px] text-amber-900 leading-relaxed">
              <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <div>
                <strong>Çift Sayım Önleme Notu:</strong> Google Tag Manager (GTM)
                kullanmıyorsanız yalnızca <strong>GA4 ID (G-...)</strong> alanını
                doldurun. Eğer GA4 etiketini GTM konteynerinizin içine
                kurduysanız, sayfa görüntülemelerinin iki kez sayılmaması için
                yalnızca <strong>GTM ID (GTM-...)</strong> alanını doldurup GA4
                kutusunu boş bırakın.
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block font-semibold text-slate-700">
                  T.C. Sağlık Bakanlığı Yasal Bilgilendirme Metni (Footer —{' '}
                  {activeSettingsLang.toUpperCase()})
                </label>
                <div className="inline-flex items-center gap-1 bg-slate-100 p-0.5 rounded-lg text-[10px] font-bold">
                  {(['tr', 'en', 'ar'] as const).map((lang) => (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => setActiveSettingsLang(lang)}
                      className={`px-2 py-0.5 rounded-md transition ${
                        activeSettingsLang === lang
                          ? 'bg-slate-900 text-white'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {lang.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>
              <textarea
                rows={3}
                dir={activeSettingsLang === 'ar' ? 'rtl' : 'ltr'}
                value={
                  activeSettingsLang === 'tr'
                    ? settings.legalNotice || ''
                    : settings.translations?.[activeSettingsLang]?.legalNotice ||
                      ''
                }
                onChange={(e) => {
                  if (activeSettingsLang === 'tr') {
                    setSettings({ ...settings, legalNotice: e.target.value });
                  } else {
                    updateSettingsTranslation(activeSettingsLang, {
                      legalNotice: e.target.value,
                    });
                  }
                }}
                placeholder={
                  activeSettingsLang === 'tr'
                    ? ''
                    : `${activeSettingsLang.toUpperCase()} yasal bilgilendirme metni (boşsa varsayılan çeviri gösterilir)`
                }
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20 resize-none"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="px-7 py-3 bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white rounded-xl font-semibold text-xs sm:text-sm shadow-sm transition flex items-center gap-2"
            >
              {saving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-amber-400" />
                  <span>Kaydediliyor...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 text-amber-400" />
                  <span>Değişiklikleri Kaydet</span>
                </>
              )}
            </button>
          </div>
        </form>
      )}

      {/* TAB 3: GÜVENLİK & ŞİFRE */}
      {activeTab === 'security' && (
        <div className="space-y-6">
          <form
            onSubmit={handlePasswordChange}
            className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-7 shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-5 text-xs"
          >
            <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3.5">
              <div className="p-2 rounded-xl bg-amber-50 text-amber-700">
                <KeyRound className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-heading font-bold tracking-tight text-slate-900 text-base">
                  Güvenlik &amp; Yönetici Şifresi Değiştir
                </h3>
                <p className="text-[11px] text-slate-500">
                  Şifrenizi güncellediğinizde güvenlik gereği tüm açık
                  oturumlarınız (Refresh Token) sonlandırılır
                </p>
              </div>
            </div>

            {passwordStatus && (
              <div
                className={`p-3.5 rounded-xl border flex items-center gap-2 ${
                  passwordStatus.type === 'success'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : 'bg-rose-50 border-rose-200 text-rose-700'
                }`}
              >
                {passwordStatus.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                )}
                <span className="font-medium">{passwordStatus.message}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Mevcut Şifre <span className="text-rose-500">*</span>
                </label>
                <input
                  type="password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Yeni Şifre <span className="text-rose-500">*</span>
                </label>
                <input
                  type="password"
                  required
                  minLength={12}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="En az 12 karakter"
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Yeni Şifre Tekrar <span className="text-rose-500">*</span>
                </label>
                <input
                  type="password"
                  required
                  minLength={12}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Yeni şifreyi doğrulayın"
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                />
              </div>
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="submit"
                disabled={changingPassword}
                className="px-6 py-2.5 bg-amber-700 hover:bg-amber-800 disabled:opacity-50 text-white rounded-xl font-semibold text-xs shadow-xs transition inline-flex items-center gap-2"
              >
                {changingPassword ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Şifre Güncelleniyor...</span>
                  </>
                ) : (
                  <>
                    <KeyRound className="w-4 h-4" />
                    <span>Şifreyi Güncelle</span>
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Session Security Info Card */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] flex items-start gap-3.5 text-xs text-slate-600">
            <div className="p-2 rounded-xl bg-emerald-50 text-emerald-700 shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h4 className="font-heading font-bold text-slate-900">
                Kurumsal Oturum Güvenliği Aktif (Access + Refresh Token Rotation)
              </h4>
              <p className="leading-relaxed">
                Yönetim paneli oturumunuz 15 dakikalık kısa ömürlü JWT Access
                Token ve SHA-256 ile özetlenmiş `HttpOnly` Refresh Token
                rotasyonu ile korunmaktadır.
              </p>
            </div>
          </div>
        </div>
      )}
        </m.div>
      </AnimatePresence>
    </div>
  );
}

export default function AdminSettingsPage() {
  return (
    <Suspense
      fallback={
        <div className="p-12 text-center text-slate-400 flex items-center justify-center gap-2 text-xs">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>Klinik ayarları yükleniyor...</span>
        </div>
      }
    >
      <AdminSettingsContent />
    </Suspense>
  );
}
