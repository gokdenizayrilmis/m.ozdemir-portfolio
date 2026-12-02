import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { LOCALES } from '@/i18n/config';

const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 20;
const MAX_PATHS_PER_REQUEST = 50;

const ipBuckets = new Map<string, { count: number; resetAt: number }>();

function getClientIp(request: NextRequest): string {
  const realIp = request.headers.get('x-real-ip')?.trim();
  if (realIp) return realIp;

  const forwardedFor = request.headers.get('x-forwarded-for');
  if (forwardedFor) {
    const first = forwardedFor.split(',')[0]?.trim();
    if (first) return first;
  }

  return 'unknown';
}

function checkRateLimit(ip: string): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();

  if (ipBuckets.size > 1000) {
    for (const [key, bucket] of ipBuckets.entries()) {
      if (bucket.resetAt <= now) {
        ipBuckets.delete(key);
      }
    }
  }

  const existing = ipBuckets.get(ip);
  if (!existing || existing.resetAt <= now) {
    ipBuckets.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return { allowed: true, retryAfterSec: 0 };
  }

  if (existing.count >= RATE_LIMIT_MAX_REQUESTS) {
    const retryAfterSec = Math.max(1, Math.ceil((existing.resetAt - now) / 1000));
    return { allowed: false, retryAfterSec };
  }

  existing.count += 1;
  return { allowed: true, retryAfterSec: 0 };
}

function isSecretValid(provided: unknown, expected: string): boolean {
  if (typeof provided !== 'string' || provided.length === 0) {
    return false;
  }

  const providedBuf = Buffer.from(provided, 'utf8');
  const expectedBuf = Buffer.from(expected, 'utf8');

  if (providedBuf.length !== expectedBuf.length) {
    return false;
  }

  return crypto.timingSafeEqual(providedBuf, expectedBuf);
}

export async function POST(request: NextRequest) {
  const clientIp = getClientIp(request);
  const rateLimit = checkRateLimit(clientIp);
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { message: 'Çok fazla revalidation isteği gönderildi. Lütfen bekleyin.' },
      {
        status: 429,
        headers: { 'Retry-After': String(rateLimit.retryAfterSec) },
      }
    );
  }

  const expectedSecret = process.env.REVALIDATION_SECRET?.trim();
  if (!expectedSecret) {
    return NextResponse.json(
      { message: 'Revalidation yapılandırması eksik.' },
      { status: 503 }
    );
  }

  // A missing or malformed body is a client error (400), not a server error.
  let body: { secret?: unknown; paths?: unknown } | null;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { message: 'Geçersiz istek gövdesi (JSON bekleniyor).' },
      { status: 400 }
    );
  }
  if (!body || typeof body !== 'object') {
    return NextResponse.json(
      { message: 'Geçersiz istek gövdesi (JSON bekleniyor).' },
      { status: 400 }
    );
  }

  try {
    const { secret, paths } = body;

    if (!isSecretValid(secret, expectedSecret)) {
      return NextResponse.json(
        { message: 'Yetkisiz revalidation isteği.' },
        { status: 401 }
      );
    }

    if (
      !Array.isArray(paths) ||
      paths.length === 0 ||
      paths.length > MAX_PATHS_PER_REQUEST
    ) {
      return NextResponse.json(
        { message: 'Geçerli bir paths dizisi gönderilmelidir.' },
        { status: 400 }
      );
    }

    const validPaths = paths.filter(
      (p): p is string => typeof p === 'string' && p.startsWith('/')
    );

    if (validPaths.length === 0) {
      return NextResponse.json(
        { message: 'Geçerli bir path değeri bulunamadı.' },
        { status: 400 }
      );
    }

    for (const path of validPaths) {
      if (path === '/') {
        revalidatePath('/', 'layout');
        for (const loc of LOCALES) {
          revalidatePath(`/${loc}`, 'layout');
        }
        continue;
      }

      revalidatePath(path);
      for (const loc of LOCALES) {
        revalidatePath(`/${loc}${path}`);
      }
    }

    return NextResponse.json({
      revalidated: true,
      paths: validPaths,
      now: Date.now(),
    });
  } catch {
    return NextResponse.json(
      { message: 'Revalidation işlemi sırasında hata oluştu.' },
      { status: 500 }
    );
  }
}

