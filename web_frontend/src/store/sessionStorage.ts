import type { AuthUser } from '../types/auth';

const SESSION_KEY = 'agriaura_user_session';
const TOKEN_KEY = 'agriaura_auth_token';

type SessionListener = () => void;
const unauthorizedListeners = new Set<SessionListener>();

/**
 * Stores the user profile and JWT token returned by login.php.
 */
export function getStoredToken(): string | null {
  try {
    const token = window.localStorage.getItem(TOKEN_KEY);
    return token && token.trim() ? token.trim() : null;
  } catch {
    return null;
  }
}

export function setStoredToken(token: string | null | undefined): void {
  try {
    if (token && token.trim()) {
      window.localStorage.setItem(TOKEN_KEY, token.trim());
    } else {
      window.localStorage.removeItem(TOKEN_KEY);
    }
  } catch {
    // ignore storage errors
  }
}
export function getStoredUser(): AuthUser | null {
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<AuthUser>;
    if (!parsed || parsed.id === undefined || !parsed.email) return null;
    return {
      id: parsed.id,
      name: String(parsed.name ?? ''),
      username: String(parsed.username ?? ''),
      email: String(parsed.email),
      phone: String(parsed.phone ?? ''),
    };
  } catch {
    return null;
  }
}

export function setStoredUser(user: AuthUser): void {
  window.localStorage.setItem(
    SESSION_KEY,
    JSON.stringify({
      id: user.id,
      name: user.name,
      username: user.username,
      email: user.email,
      phone: user.phone,
    })
  );
}

export function clearStoredUser(): void {
  window.localStorage.removeItem(SESSION_KEY);
  window.localStorage.removeItem(TOKEN_KEY);
}

export function getStoredUserId(): number | null {
  const user = getStoredUser();
  if (!user) return null;
  const numericId = Number(user.id);
  return Number.isFinite(numericId) && numericId > 0 ? numericId : null;
}

export function onSessionExpired(listener: SessionListener): () => void {
  unauthorizedListeners.add(listener);
  return () => unauthorizedListeners.delete(listener);
}

export function notifySessionExpired(): void {
  clearStoredUser();
  unauthorizedListeners.forEach((listener) => listener());
}
