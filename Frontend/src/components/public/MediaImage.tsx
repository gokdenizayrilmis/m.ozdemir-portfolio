import Image, { type ImageProps } from 'next/image';
import { BACKEND_ORIGIN } from '@/constants/api-endpoints';

/**
 * Only our own assets go through the Next.js image optimizer: relative paths
 * (public/) and uploads served by the API (resolveMediaUrl normalises every
 * /uploads/ URL to BACKEND_ORIGIN). next.config.mjs allows exactly those
 * hosts, so /_next/image cannot be used as an open image proxy. Any other
 * absolute URL pasted into the CMS is loaded directly by the browser.
 */
export function isOptimizableImageSrc(src: ImageProps['src']): boolean {
  if (typeof src !== 'string') return true; // static import
  if (src.startsWith('/') && !src.startsWith('//')) return true;
  return src.startsWith(`${BACKEND_ORIGIN}/uploads/`);
}

export default function MediaImage({ unoptimized, ...props }: ImageProps) {
  return (
    <Image {...props} unoptimized={unoptimized || !isOptimizableImageSrc(props.src)} />
  );
}
