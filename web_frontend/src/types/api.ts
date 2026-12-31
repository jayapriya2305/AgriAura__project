/**
 * Shared response envelope shapes matching the existing AgriAura PHP APIs.
 * Note: PHP endpoints mix `{ status: "success" }` and `{ success: true }`.
 */
export interface StatusEnvelope<TStatus extends string = string> {
  status: TStatus;
  message?: string;
  db_error?: string;
}

export interface SuccessEnvelope<TData = undefined> {
  success: boolean;
  message?: string;
  data?: TData;
}

export type ApiErrorCode =
  | 'NETWORK_ERROR'
  | 'TIMEOUT'
  | 'HTTP_ERROR'
  | 'INVALID_JSON'
  | 'UNAUTHORIZED'
  | 'UNKNOWN';

export interface ApiErrorDetails {
  code: ApiErrorCode;
  message: string;
  status?: number;
  endpoint?: string;
  raw?: unknown;
}
