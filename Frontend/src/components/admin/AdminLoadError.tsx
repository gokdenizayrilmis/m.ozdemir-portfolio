'use client';

import { AlertTriangle, RotateCcw } from 'lucide-react';

interface AdminLoadErrorProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  retrying?: boolean;
}

/**
 * Shown when admin data could not be loaded from the API.
 * Admin screens must never fall back to placeholder data: editing or saving
 * placeholder content would overwrite the real records.
 */
export default function AdminLoadError({
  title = 'Veriler yüklenemedi',
  message = 'Sunucuya ulaşılamadı veya bir hata oluştu. Yanlış verinin üzerine yazmamak için düzenleme devre dışı bırakıldı.',
  onRetry,
  retrying = false,
}: AdminLoadErrorProps) {
  return (
    <div
      role="alert"
      className="flex flex-col sm:flex-row sm:items-center gap-4 p-5 rounded-2xl border border-rose-200 bg-rose-50 text-rose-900"
    >
      <div className="w-10 h-10 shrink-0 rounded-xl bg-white border border-rose-200 flex items-center justify-center text-rose-600">
        <AlertTriangle className="w-5 h-5" />
      </div>
      <div className="flex-1 min-w-0 space-y-0.5">
        <p className="text-sm font-bold">{title}</p>
        <p className="text-xs text-rose-800 leading-relaxed">{message}</p>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          disabled={retrying}
          className="shrink-0 inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-rose-700 hover:bg-rose-800 disabled:opacity-60 text-white text-xs font-semibold transition"
        >
          <RotateCcw className={`w-3.5 h-3.5 ${retrying ? 'animate-spin' : ''}`} />
          <span>{retrying ? 'Yeniden deneniyor...' : 'Tekrar Dene'}</span>
        </button>
      )}
    </div>
  );
}
