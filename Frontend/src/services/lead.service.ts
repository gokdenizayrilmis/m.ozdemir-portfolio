import { API_ENDPOINTS } from '@/constants/api-endpoints';
import {
  Lead,
  LeadRangeFilter,
  LeadsSummary,
  PagedLeadsResponse,
  Result,
  TrackClickPayload,
} from '@/types';
import { httpClient } from './http-client';

export const leadService = {
  async trackClick(payload: TrackClickPayload): Promise<Result<Lead>> {
    const endpointUrl = httpClient.getFullUrl(API_ENDPOINTS.LEADS.TRACK_CLICK);

    if (typeof window !== 'undefined' && navigator.sendBeacon) {
      try {
        const jsonBlob = new Blob([JSON.stringify(payload)], {
          type: 'application/json',
        });
        navigator.sendBeacon(endpointUrl, jsonBlob);
        return {
          isSuccess: true,
          message: 'Mikro-dönüşüm kaydedildi.',
          errors: [],
        };
      } catch {
        // Fallback to fetch if sendBeacon fails
      }
    }

    return httpClient.post<Lead>(API_ENDPOINTS.LEADS.TRACK_CLICK, payload, {
      keepalive: true,
      timeoutMs: 2500,
    });
  },

  async getSummary(range: LeadRangeFilter = '30d'): Promise<LeadsSummary> {
    const res = await httpClient.get<LeadsSummary>(
      API_ENDPOINTS.LEADS.SUMMARY(range),
      { cache: 'no-store', timeoutMs: 5000 }
    );
    return (
      res.data || {
        totalClicks: 0,
        whatsAppClicks: 0,
        phoneClicks: 0,
        byCampaign: [],
        byPage: [],
        dailyTrend: [],
        previousPeriod: null,
      }
    );
  },

  async getPagedLeads(params: {
    range?: LeadRangeFilter;
    type?: string;
    page?: number;
    pageSize?: number;
    search?: string;
  }): Promise<PagedLeadsResponse> {
    const res = await httpClient.get<PagedLeadsResponse>(
      API_ENDPOINTS.LEADS.LIST(params),
      { cache: 'no-store', timeoutMs: 5000 }
    );
    return (
      res.data || {
        items: [],
        totalCount: 0,
        page: params.page || 1,
        pageSize: params.pageSize || 10,
      }
    );
  },

  async downloadCsv(
    range: LeadRangeFilter = '30d',
    type?: string
  ): Promise<Result<void>> {
    if (typeof window === 'undefined') {
      return {
        isSuccess: false,
        message: 'Bu işlem yalnızca tarayıcıda desteklenir.',
        errors: ['UnsupportedEnvironment'],
      };
    }

    const endpoint = API_ENDPOINTS.LEADS.EXPORT(range, type);
    const url = httpClient.getFullUrl(endpoint);
    let token = httpClient.getAccessToken();

    try {
      let res = await fetch(url, {
        method: 'GET',
        credentials: 'include',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });

      if (res.status === 401) {
        token = await httpClient.tryRefreshAccessToken();
        if (!token) {
          return {
            isSuccess: false,
            message: 'Oturum süreniz doldu. Lütfen tekrar giriş yapınız.',
            errors: ['Unauthorized'],
          };
        }
        res = await fetch(url, {
          method: 'GET',
          credentials: 'include',
          headers: { Authorization: `Bearer ${token}` },
        });
      }

      if (res.status === 429) {
        const retryAfterHeader = res.headers.get('Retry-After');
        const retrySeconds = retryAfterHeader
          ? parseInt(retryAfterHeader, 10)
          : NaN;
        const message =
          !Number.isNaN(retrySeconds) && retrySeconds > 0
            ? `Çok fazla rapor indirme isteği yaptınız. Lütfen ${retrySeconds} saniye sonra tekrar deneyin.`
            : 'Çok fazla rapor indirme isteği yaptınız. Lütfen birkaç saniye bekleyip tekrar deneyin.';
        return {
          isSuccess: false,
          message,
          errors: ['TooManyRequests'],
        };
      }

      if (!res.ok) {
        return {
          isSuccess: false,
          message: 'Excel raporu indirilirken bir hata oluştu.',
          errors: ['ExportFailed'],
        };
      }

      const blob = await res.blob();
      const downloadUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = `donusum-raporu-${range}-${new Date().toISOString().slice(0, 10)}.xlsx`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(downloadUrl);

      return {
        isSuccess: true,
        message: 'Excel (.xlsx) dönüşüm raporu indirildi.',
        errors: [],
      };
    } catch {
      return {
        isSuccess: false,
        message: 'Sunucuya bağlanırken bir hata oluştu.',
        errors: ['NetworkError'],
      };
    }
  },
};
