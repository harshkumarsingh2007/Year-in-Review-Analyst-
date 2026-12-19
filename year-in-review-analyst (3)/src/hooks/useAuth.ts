import { useCallback, useState } from 'react';
import type { AuthUser } from '../types';

interface AuthApiResponse {
  user?: AuthUser;
  token?: string;
  error?: string;
}

export function useAuth() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const clearError = useCallback(() => setError(null), []);

  const signup = useCallback(async (name: string, phone: string): Promise<boolean> => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone }),
      });
      const data = (await res.json()) as AuthApiResponse;
      if (!res.ok || !data.user || !data.token) {
        setError(data.error || 'Unable to create your account.');
        return false;
      }
      setUser(data.user);
      setToken(data.token);
      return true;
    } catch {
      setError('Network error while creating your account. Please try again.');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const login = useCallback(async (phone: string, name?: string): Promise<boolean> => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, name: name?.trim() || undefined }),
      });
      const data = (await res.json()) as AuthApiResponse;
      if (!res.ok || !data.user || !data.token) {
        setError(data.error || 'Unable to log in with that phone number.');
        return false;
      }
      setUser(data.user);
      setToken(data.token);
      return true;
    } catch {
      setError('Network error while logging in. Please try again.');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch {
      // Clear local session regardless of network outcome
    } finally {
      setUser(null);
      setToken(null);
      setError(null);
    }
  }, []);

  return {
    user,
    token,
    isAuthenticated: Boolean(user && token),
    isLoading,
    error,
    clearError,
    signup,
    login,
    logout,
  };
}
