import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { AuthUserProfileDto } from '../../shared/contracts/index';

const ADMIN_TOKEN_STORAGE_KEY = 'ntbl_admin_token';

interface AuthContextValue {
  user: AuthUserProfileDto | null;
  accessToken: string | null;
  adminToken: string | null;
  loading: boolean;
  refreshUser: () => Promise<AuthUserProfileDto | null>;
  setSession: (user: AuthUserProfileDto, token: string) => void;
  verifyAdminToken: (token: string) => Promise<{ ok: boolean; error?: string }>;
  logout: () => Promise<void>;
  authFetch: (input: string, init?: RequestInit) => Promise<Response>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function readStoredAdminToken(): string | null {
  try {
    return window.sessionStorage.getItem(ADMIN_TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUserProfileDto | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [adminToken, setAdminToken] = useState<string | null>(() => readStoredAdminToken());
  const [loading, setLoading] = useState(true);

  const authFetch = useCallback(
    async (input: string, init: RequestInit = {}) => {
      const headers = new Headers(init.headers ?? {});
      const effectiveToken = accessToken ?? adminToken;
      if (effectiveToken && !headers.has('Authorization')) {
        headers.set('Authorization', `Bearer ${effectiveToken}`);
      }
      return fetch(input, {
        ...init,
        headers,
        credentials: 'include',
      });
    },
    [accessToken, adminToken]
  );

  const refreshUser = useCallback(async (): Promise<AuthUserProfileDto | null> => {
    try {
      const effectiveToken = accessToken ?? adminToken;
      const res = await fetch('/api/auth/session', {
        credentials: 'include',
        headers: effectiveToken ? { Authorization: `Bearer ${effectiveToken}` } : undefined,
      });
      if (!res.ok) {
        setUser(null);
        return null;
      }
      const data = (await res.json()) as { authenticated?: boolean; user?: AuthUserProfileDto | null };
      if (data.authenticated && data.user) {
        setUser(data.user);
        return data.user;
      }
      setUser(null);
      return null;
    } catch {
      return null;
    } finally {
      setLoading(false);
    }
  }, [accessToken, adminToken]);

  useEffect(() => {
    void refreshUser();
  }, [refreshUser]);

  const setSession = useCallback((nextUser: AuthUserProfileDto, token: string) => {
    setUser(nextUser);
    setAccessToken(token);
    setLoading(false);
  }, []);

  const verifyAdminToken = useCallback(async (rawToken: string) => {
    const trimmed = rawToken.trim();
    if (!trimmed) {
      return { ok: false, error: 'Vui lòng nhập Admin Token.' };
    }
    try {
      const res = await fetch('/api/auth/verify', {
        method: 'POST',
        headers: { Authorization: `Bearer ${trimmed}` },
      });
      const data = (await res.json()) as {
        success?: boolean;
        error?: string;
        message?: string;
        user?: AuthUserProfileDto;
      };
      if (!res.ok || !data.success) {
        return { ok: false, error: data.message ?? data.error ?? 'Sai Admin Token' };
      }
      try {
        window.sessionStorage.setItem(ADMIN_TOKEN_STORAGE_KEY, trimmed);
      } catch {
        // Ignore sessionStorage unavailable errors
      }
      setAdminToken(trimmed);
      setUser(
        data.user ?? {
          id: 'admin-token',
          email: 'donghanh@nangtambanle.com',
          fullName: 'Quản trị viên (Admin Token)',
          role: 'admin',
        }
      );
      return { ok: true };
    } catch {
      return { ok: false, error: 'Không thể kết nối máy chủ xác thực.' };
    }
  }, []);

  const logout = useCallback(async () => {
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' }).catch(() => {});
    try {
      window.sessionStorage.removeItem(ADMIN_TOKEN_STORAGE_KEY);
    } catch {
      // Ignore
    }
    setUser(null);
    setAccessToken(null);
    setAdminToken(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      accessToken,
      adminToken,
      loading,
      refreshUser,
      setSession,
      verifyAdminToken,
      logout,
      authFetch,
    }),
    [user, accessToken, adminToken, loading, refreshUser, setSession, verifyAdminToken, logout, authFetch]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
