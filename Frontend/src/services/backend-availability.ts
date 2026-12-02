import type { Result } from '@/types';

export class BackendUnavailableError extends Error {
  constructor(resource: string) {
    super(`Backend unavailable while loading ${resource}`);
    this.name = 'BackendUnavailableError';
  }
}

/** True when the API could not be reached or failed (not for 4xx answers). */
export function isBackendOffline(res: Pick<Result<unknown>, 'errors'>): boolean {
  return Boolean(
    res.errors?.includes('NetworkError') || res.errors?.includes('ServerError')
  );
}

/**
 * Decides what a public loader returns when the API is down.
 *
 * At production runtime it throws: ISR then keeps serving the last good page
 * (and retries on the next request) instead of caching placeholder content,
 * empty lists or 404s for the whole revalidate window. A page that was never
 * generated shows the localized error page.
 *
 * During `next build`, in development and in the browser the placeholder is
 * returned, so a cold-starting API cannot fail a deploy or the local preview.
 */
export function placeholderOrThrow<T>(placeholder: T, resource: string): T {
  if (typeof window !== 'undefined') return placeholder;
  if (process.env.NEXT_PHASE === 'phase-production-build') return placeholder;
  if (process.env.NODE_ENV !== 'production') return placeholder;
  throw new BackendUnavailableError(resource);
}
