import { BACKEND_ORIGIN } from '@/constants/api-endpoints';
import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPhoneNumber(phone: string): string {
  return phone.replace(/[^\d+]/g, '');
}

export function createWhatsAppUrl(
  phone: string,
  message: string = 'Merhaba Prof. Dr. Mustafa Özdemir Kliniği, randevu ve bilgi almak istiyorum.'
): string {
  const cleanPhone = phone.replace(/[^\d]/g, '');
  const encodedMsg = encodeURIComponent(message);
  return `https://wa.me/${cleanPhone}?text=${encodedMsg}`;
}

export function resolveMediaUrl(url?: string, fallback: string = ''): string {
  const raw = (url || fallback || '').trim();
  if (!raw) return '';
  if (raw.startsWith('data:')) {
    return raw;
  }

  // Serve static corporate assets directly from Frontend public/corporate (Edge CDN),
  // including any legacy '/uploads/corporate/*' paths stored in existing DB records.
  const legacyCorporateMarker = '/uploads/corporate/';
  const legacyCorporateIndex = raw.toLowerCase().indexOf(legacyCorporateMarker);
  if (legacyCorporateIndex >= 0) {
    return `/corporate/${raw.slice(legacyCorporateIndex + legacyCorporateMarker.length)}`;
  }
  if (raw.toLowerCase().startsWith('/corporate/')) {
    return raw;
  }

  // Normalize any relative or previously saved absolute /uploads/... URL to the active BACKEND_ORIGIN
  const uploadsIndex = raw.toLowerCase().indexOf('/uploads/');
  if (uploadsIndex >= 0) {
    const relativeUploadsPath = raw.slice(uploadsIndex);
    return `${BACKEND_ORIGIN}${relativeUploadsPath}`;
  }

  if (raw.startsWith('http://') || raw.startsWith('https://')) {
    return raw;
  }

  return raw;
}

export function estimateReadingMinutes(htmlContent?: string): number {
  if (!htmlContent) return 2;
  const plainText = htmlContent.replace(/<[^>]+>/g, ' ').trim();
  const wordCount = plainText ? plainText.split(/\s+/).length : 0;
  return Math.max(1, Math.round(wordCount / 180));
}
