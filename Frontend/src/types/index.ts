export interface Result<T = void> {
  isSuccess: boolean;
  message: string;
  errors: string[];
  data?: T;
}

export interface SeoMetadata {
  metaTitle: string;
  metaDescription: string;
  canonicalUrl?: string;
  ogImageUrl?: string;
  focusKeywords: string[];
  noIndex: boolean;
  schemaType: string;
}

export type SupportedTranslationLocale = 'en' | 'ar';

export interface FaqItem {
  question: string;
  answer: string;
}

export interface CategoryTranslation {
  title: string;
  description: string;
  seo?: SeoMetadata;
}

export interface Category {
  id: string;
  title: string;
  slug: string;
  description: string;
  displayOrder: number;
  seo: SeoMetadata;
  translations?: Partial<Record<SupportedTranslationLocale, CategoryTranslation>>;
  createdAt: string;
  updatedAt?: string;
}

export interface TreatmentTranslation {
  title: string;
  summary: string;
  htmlContent: string;
  faqs: FaqItem[];
  seo: SeoMetadata;
}

export interface Treatment {
  id: string;
  title: string;
  slug: string;
  categoryId: string;
  categorySlug: string;
  summary: string;
  htmlContent: string;
  coverImageUrl: string;
  displayOrder: number;
  isPublished: boolean;
  faqs: FaqItem[];
  seo: SeoMetadata;
  translations?: Partial<Record<SupportedTranslationLocale, TreatmentTranslation>>;
  createdAt: string;
  updatedAt?: string;
}

export interface BlogPostTranslation {
  title: string;
  summary: string;
  htmlContent: string;
  tags: string[];
  seo: SeoMetadata;
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  summary: string;
  htmlContent: string;
  coverImageUrl: string;
  author: string;
  publishedAt: string;
  isPublished: boolean;
  tags: string[];
  seo: SeoMetadata;
  translations?: Partial<Record<SupportedTranslationLocale, BlogPostTranslation>>;
  createdAt: string;
  updatedAt?: string;
}

export interface SocialMediaLinks {
  instagram?: string;
  facebook?: string;
  youTube?: string;
  linkedIn?: string;
  twitter?: string;
}

export interface SiteSettingsTranslation {
  clinicName: string;
  workingHours: string;
  legalNotice: string;
}

export interface SiteSettings {
  id: string;
  clinicName: string;
  address: string;
  phoneNumbers: string[];
  whatsAppNumber: string;
  email: string;
  workingHours: string;
  googleMapsEmbedUrl: string;
  socialMedia: SocialMediaLinks;
  googleTagManagerId?: string;
  googleAnalyticsId?: string;
  legalNotice: string;
  translations?: Partial<Record<SupportedTranslationLocale, SiteSettingsTranslation>>;
  createdAt: string;
  updatedAt?: string;
}

export interface Lead {
  id: string;
  sourcePageSlug: string;
  conversionType: 'WhatsAppClick' | 'PhoneClick';
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  gclid?: string | null;
  gbraid?: string | null;
  wbraid?: string | null;
  referrer?: string | null;
  createdAt: string;
  updatedAt?: string;
}

export type LeadRangeFilter = 'today' | '7d' | '30d' | 'month' | 'all';

export interface CampaignClickStat {
  campaign: string;
  count: number;
}

export interface PageClickStat {
  pageSlug: string;
  count: number;
}

export interface DailyTrendPoint {
  date: string;
  label: string;
  whatsApp: number;
  phone: number;
  total: number;
}

export interface HourlyClickStat {
  hour: number;
  label: string;
  whatsApp: number;
  phone: number;
  total: number;
}

export interface PreviousPeriodComparison {
  previousTotalClicks: number;
  previousWhatsAppClicks: number;
  previousPhoneClicks: number;
  totalChangePercent?: number | null;
  whatsAppChangePercent?: number | null;
  phoneChangePercent?: number | null;
}

export interface LeadsSummary {
  totalClicks: number;
  whatsAppClicks: number;
  phoneClicks: number;
  byCampaign: CampaignClickStat[];
  byPage: PageClickStat[];
  dailyTrend: DailyTrendPoint[];
  hourlyDistribution?: HourlyClickStat[];
  businessHoursClicks?: number;
  afterHoursClicks?: number;
  previousPeriod?: PreviousPeriodComparison | null;
  previousTotalClicks?: number | null;
  totalChangePercent?: number | null;
  whatsAppChangePercent?: number | null;
  phoneChangePercent?: number | null;
  byLocale?: LocaleClickStat[] | null;
}

/** Conversions per site language, derived from the clicked page path. */
export interface LocaleClickStat {
  locale: 'tr' | 'en' | 'ar' | string;
  total: number;
  whatsApp: number;
  phone: number;
}

export interface PagedLeadsResponse {
  items: Lead[];
  totalCount: number;
  page: number;
  pageSize: number;
}

export interface AdminAuthResponse {
  accessToken: string;
  email: string;
  fullName: string;
  role: string;
}

export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
}

export interface AdminUser {
  id: string;
  email: string;
  fullName: string;
  role: string;
  createdAt: string;
}

export interface CreateAdminUserPayload {
  fullName: string;
  email: string;
  password: string;
}

export interface TrackClickPayload {
  conversionType: 'WhatsAppClick' | 'PhoneClick';
  sourcePageSlug: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  gclid?: string;
  gbraid?: string;
  wbraid?: string;
  referrer?: string;
}

/** Attribution captured on the landing page and kept for the browser session. */
export interface UtmData {
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  /** Google Ads click identifiers (web, iOS app-to-web, iOS web-to-app). */
  gclid?: string;
  gbraid?: string;
  wbraid?: string;
  /** External referrer of the landing page: origin + path, no query string. */
  referrer?: string;
}
