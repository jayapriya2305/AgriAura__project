import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { authService } from '../services/authService';
import {
  clearStoredUser,
  getStoredUser,
  onSessionExpired,
  setStoredToken,
  setStoredUser,
} from '../store/sessionStorage';
import type {
  AuthUser,
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
} from '../types/auth';

export interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  login: (payload: LoginRequest) => Promise<LoginResponse>;
  register: (payload: RegisterRequest) => Promise<RegisterResponse>;
  updateUser: (nextUser: AuthUser) => void;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

/**
 * Client-side authentication state backed by the PHP JWT endpoints.
 *
 * - login.php returns a signed HS256 JWT token alongside the user profile.
 * - apiClient attaches `Authorization: Bearer <token>` on outgoing requests, and
 *   user-scoped PHP endpoints enforce ownership via `require_auth_user(...)`.
 * - ProtectedRoute guards handle client UX; backend JWT checks enforce authorization.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => getStoredUser());

  const logout = useCallback(() => {
    clearStoredUser();
    setUser(null);
  }, []);

  const login = useCallback(async (payload: LoginRequest): Promise<LoginResponse> => {
    const response = await authService.login({
      email: payload.email.trim(),
      password: payload.password,
    });

    if (response.status === 'success' && response.user) {
      setStoredToken(response.token ?? null);
      setStoredUser(response.user);
      setUser(response.user);
    }

    return response;
  }, []);

  const register = useCallback(async (payload: RegisterRequest): Promise<RegisterResponse> => {
    return authService.register({
      name: payload.name.trim(),
      username: payload.username.trim(),
      email: payload.email.trim(),
      phone: payload.phone.trim(),
      password: payload.password,
      confirm_password: payload.confirm_password,
    });
  }, []);

  const updateUser = useCallback((nextUser: AuthUser) => {
    setStoredUser(nextUser);
    setUser(nextUser);
  }, []);

  // Keep auth state synchronized with unauthorized events and other browser tabs
  useEffect(() => {
    const unsubscribe = onSessionExpired(() => setUser(null));
    const handleStorage = (event: StorageEvent) => {
      if (event.key === 'agriaura_user_session') {
        setUser(getStoredUser());
      }
    };

    window.addEventListener('storage', handleStorage);
    return () => {
      unsubscribe();
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  const contextValue = useMemo(
    () => ({
      user,
      isAuthenticated: user !== null,
      login,
      register,
      updateUser,
      logout,
    }),
    [user, login, register, updateUser, logout]
  );

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
}
