import { apiClient } from './apiClient';
import type {
  DeleteAccountRequest,
  DeleteAccountResponse,
  ForgotPasswordRequest,
  ForgotPasswordResponse,
  LoginRequest,
  LoginResponse,
  ProfileResponse,
  RegisterRequest,
  RegisterResponse,
  ResetPasswordRequest,
  ResetPasswordResponse,
  SendOtpRequest,
  SendOtpResponse,
  UpdateProfileRequest,
  VerifyOtpRequest,
  VerifyOtpResponse,
} from '../types/auth';

/**
 * Authentication & Profile endpoints backed by existing PHP files in agriaura_api/.
 */
export const authService = {
  async register(payload: RegisterRequest): Promise<RegisterResponse> {
    const { data } = await apiClient.post<RegisterResponse>('/register.php', payload);
    return data;
  },

  async login(payload: LoginRequest): Promise<LoginResponse> {
    const { data } = await apiClient.post<LoginResponse>('/login.php', payload);
    return data;
  },

  async forgotPassword(payload: ForgotPasswordRequest): Promise<ForgotPasswordResponse> {
    const { data } = await apiClient.post<ForgotPasswordResponse>('/forgot_password.php', payload);
    return data;
  },

  async sendOtp(payload: SendOtpRequest): Promise<SendOtpResponse> {
    const { data } = await apiClient.post<SendOtpResponse>('/send_otp.php', payload);
    return data;
  },

  async verifyOtp(payload: VerifyOtpRequest): Promise<VerifyOtpResponse> {
    const { data } = await apiClient.post<VerifyOtpResponse>('/verify_otp.php', payload);
    return data;
  },

  async resetPassword(payload: ResetPasswordRequest): Promise<ResetPasswordResponse> {
    const { data } = await apiClient.post<ResetPasswordResponse>('/reset_password.php', payload);
    return data;
  },

  async getProfile(userId: number): Promise<ProfileResponse> {
    const { data } = await apiClient.get<ProfileResponse>('/get_profile.php', {
      params: { user_id: userId },
    });
    return data;
  },

  async updateProfile(payload: UpdateProfileRequest): Promise<ProfileResponse> {
    const { data } = await apiClient.post<ProfileResponse>('/update_profile.php', payload);
    return data;
  },

  async deleteAccount(payload: DeleteAccountRequest): Promise<DeleteAccountResponse> {
    const { data } = await apiClient.post<DeleteAccountResponse>('/delete_account.php', payload);
    return data;
  },
};
