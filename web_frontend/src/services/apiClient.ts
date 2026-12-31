import axios from 'axios';
import type { AxiosError, AxiosRequestConfig } from 'axios';
import type { ApiErrorCode, ApiErrorDetails } from '../types/api';
import { getStoredToken, notifySessionExpired } from '../store/sessionStorage';

export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/+$/, '');

export class ApiError extends Error implements ApiErrorDetails {
  readonly code: ApiErrorCode;
  readonly status?: number;
  readonly endpoint?: string;
  readonly raw?: unknown;

  constructor(details: ApiErrorDetails) {
    super(details.message);
    this.name = 'ApiError';
    this.code = details.code;
    this.status = details.status;
    this.endpoint = details.endpoint;
    this.raw = details.raw;
  }
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
});

// Attach Bearer JWT token when signed in, and let FormData set multipart boundary automatically
apiClient.interceptors.request.use((config) => {
  const token = getStoredToken();
  if (token && config.headers) {
    config.headers['Authorization'] = `Bearer ${token}`;
  }
  if (config.data instanceof FormData && config.headers) {
    delete config.headers['Content-Type'];
  }
  return config;
});

// Normalize responses and catch PHP HTML error output (e.g. display_errors=1 warnings)
apiClient.interceptors.response.use(
  (response) => {
    const endpoint = response.config.url;

    if (typeof response.data === 'string') {
      const trimmed = response.data.trim();
      if (trimmed === '') {
        throw new ApiError({
          code: 'INVALID_JSON',
          message: 'The server returned an empty response.',
          status: response.status,
          endpoint,
          raw: response.data,
        });
      }

      try {
        response.data = JSON.parse(trimmed);
      } catch {
        throw new ApiError({
          code: 'INVALID_JSON',
          message: 'The server returned a non-JSON response. Check PHP error output or Apache logs.',
          status: response.status,
          endpoint,
          raw: trimmed.slice(0, 300),
        });
      }
    }

    return response;
  },
  (error: unknown) => {
    if (error instanceof ApiError) {
      return Promise.reject(error);
    }

    if (axios.isAxiosError(error)) {
      return Promise.reject(normalizeAxiosError(error));
    }

    return Promise.reject(
      new ApiError({
        code: 'UNKNOWN',
        message: error instanceof Error ? error.message : 'An unexpected request error occurred.',
        raw: error,
      })
    );
  }
);

function normalizeAxiosError(error: AxiosError): ApiError {
  const endpoint = error.config?.url;
  const status = error.response?.status;

  if (error.code === 'ECONNABORTED') {
    return new ApiError({
      code: 'TIMEOUT',
      message: 'The request timed out. Confirm XAMPP Apache and MySQL are running.',
      endpoint,
      raw: error,
    });
  }

  if (!error.response) {
    return new ApiError({
      code: 'NETWORK_ERROR',
      message: 'Cannot reach the AgriAura backend. Check that Apache is running on localhost.',
      endpoint,
      raw: error,
    });
  }

  if (status === 401) {
    notifySessionExpired();
    return new ApiError({
      code: 'UNAUTHORIZED',
      message: 'Your session has expired. Please sign in again.',
      status,
      endpoint,
      raw: error.response.data,
    });
  }

  const serverMessage =
    typeof error.response.data === 'object' &&
    error.response.data !== null &&
    'message' in error.response.data &&
    typeof (error.response.data as { message: unknown }).message === 'string'
      ? (error.response.data as { message: string }).message
      : undefined;

  return new ApiError({
    code: 'HTTP_ERROR',
    message: serverMessage || `Request failed with HTTP ${status}.`,
    status,
    endpoint,
    raw: error.response.data,
  });
}

/**
 * Helper for multipart/form-data uploads.
 * Note: None of the 14 existing agriaura_api PHP endpoints accept multipart uploads yet.
 */
export function createMultipartConfig(
  onUploadProgress?: AxiosRequestConfig['onUploadProgress']
): AxiosRequestConfig {
  return {
    headers: {
      'Content-Type': undefined,
    },
    onUploadProgress,
  };
}

/**
 * Resolves an image identifier or path into a usable URL.
 * - Full http(s) URLs and data/blob URLs are returned unchanged.
 * - Root-relative paths are returned unchanged.
 * - Bare filenames resolve inside /assets/ (for local copied app assets) unless an API base is specified.
 * Note: Existing PHP endpoints do not serve uploaded media files yet.
 */
export function resolveImageUrl(
  imagePath: string | null | undefined,
  options?: { fromBackend?: boolean; fallback?: string }
): string {
  const fallback = options?.fallback ?? '/assets/agriaura_logo.png';
  if (!imagePath || !imagePath.trim()) return fallback;

  const trimmed = imagePath.trim();
  if (/^(https?:|data:|blob:)/i.test(trimmed)) return trimmed;
  if (trimmed.startsWith('/')) return trimmed;

  if (options?.fromBackend) {
    return `${API_BASE_URL}/${trimmed.replace(/^\/+/, '')}`;
  }

  const hasExt = /\.[a-z0-9]{2,5}$/i.test(trimmed);
  return `/assets/${hasExt ? trimmed : `${trimmed}.png`}`;
}

export function getApiErrorMessage(error: unknown, fallback = 'Something went wrong.'): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error) return error.message;
  return fallback;
}
