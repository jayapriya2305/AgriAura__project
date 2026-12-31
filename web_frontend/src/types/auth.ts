import type { StatusEnvelope } from './api';

/**
 * Exact user record returned by login.php.
 * Note: password is NEVER returned by the backend or stored on the client.
 */
export interface AuthUser {
  id: string | number;
  name: string;
  username: string;
  email: string;
  phone: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginSuccessResponse {
  status: 'success';
  user: AuthUser;
  token?: string;
}

export interface LoginFailureResponse {
  status: 'invalid' | 'error';
  message?: string;
}

export type LoginResponse = LoginSuccessResponse | LoginFailureResponse;

export interface RegisterRequest {
  name: string;
  username: string;
  email: string;
  phone: string;
  password: string;
  confirm_password: string;
}

export type RegisterResponse = StatusEnvelope<
  'success' | 'password_mismatch' | 'email_exists' | 'error'
>;

export interface ForgotPasswordRequest {
  email: string;
}

export type ForgotPasswordResponse = StatusEnvelope<'success' | 'not_found' | 'error'>;

export interface SendOtpRequest {
  email: string;
}

export type SendOtpResponse = StatusEnvelope<
  'success' | 'invalid_email' | 'not_found' | 'mail_failed'
>;

export interface VerifyOtpRequest {
  email: string;
  otp: string;
}

export type VerifyOtpResponse = StatusEnvelope<'success' | 'invalid_otp' | 'error'>;

export interface ResetPasswordRequest {
  email: string;
  new_password: string;
  confirm_password: string;
}

export interface ResetPasswordResponse
  extends StatusEnvelope<'success' | 'password_mismatch' | 'otp_not_verified' | 'error'> {
  debug_email?: string;
}

export interface ProfileResponse extends StatusEnvelope<'success' | 'not_found' | 'error'> {
  user?: AuthUser;
}

export interface UpdateProfileRequest {
  user_id: number;
  name: string;
  phone: string;
}

export interface DeleteAccountRequest {
  user_id: number;
}

export type DeleteAccountResponse = StatusEnvelope<'success' | 'not_found' | 'error'>;
