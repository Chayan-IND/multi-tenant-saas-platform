import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { login as apiLogin, restoreSession } from '../api/client';
import {
  clearStoredToken,
  decodeToken,
  getStoredToken,
  isTokenExpired,
} from '../utils/token';
import { useTenant } from './TenantContext';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const { tenantSlug, tenant, loading: tenantLoading } = useTenant();
  const [user, setUser] = useState(null);
  const [authError, setAuthError] = useState('');
  const [initializing, setInitializing] = useState(() => Boolean(getStoredToken()));

  const logout = useCallback((reason = '') => {
    clearStoredToken();
    setUser(null);
    if (reason) {
      setAuthError(reason);
    }
  }, []);

  // Validate session on app load and enforce strict cross-tenant isolation
  useEffect(() => {
    if (tenantLoading) return;

    let cancelled = false;
    async function initAuth() {
      const token = getStoredToken();
      if (!token) {
        if (!cancelled) {
          setUser(null);
          setInitializing(false);
        }
        return;
      }

      const decoded = decodeToken(token);
      if (!decoded) {
        if (!cancelled) {
          logout('Your session token was invalid. Please sign in again.');
          setInitializing(false);
        }
        return;
      }

      if (isTokenExpired(decoded)) {
        if (!cancelled) {
          logout('Your session expired. Please sign in again.');
          setInitializing(false);
        }
        return;
      }

      // Tenant-isolation check on app load
      if (decoded.tenantId !== tenantSlug) {
        if (!cancelled) {
          logout(
            `Tenant mismatch: your session token belonged to "${decoded.tenantId}" and was rejected by "${tenantSlug}".`
          );
          setInitializing(false);
        }
        return;
      }

      try {
        const sessionUser = await restoreSession();
        if (!cancelled) {
          setUser(sessionUser);
        }
      } catch (err) {
        if (!cancelled) {
          logout(err?.message || 'Session validation failed.');
        }
      } finally {
        if (!cancelled) {
          setInitializing(false);
        }
      }
    }

    initAuth();
    return () => {
      cancelled = true;
    };
  }, [tenantSlug, tenantLoading, logout]);

  // Listen for API-layer session invalidation (e.g. 403 Tenant mismatch during runtime)
  useEffect(() => {
    const handleInvalidated = (event) => {
      const msg = event?.detail?.message || 'Session ended. Please sign in again.';
      logout(msg);
    };

    window.addEventListener('tenantos:session-invalidated', handleInvalidated);
    return () => {
      window.removeEventListener('tenantos:session-invalidated', handleInvalidated);
    };
  }, [logout]);

  // Auto-logout timer when token expires
  useEffect(() => {
    if (!user) return undefined;
    const token = getStoredToken();
    const decoded = decodeToken(token);
    if (!decoded) return undefined;

    const msRemaining = decoded.exp - Date.now();
    if (msRemaining <= 0) {
      logout('Your session expired. Please sign in again.');
      return undefined;
    }

    const timer = window.setTimeout(() => {
      logout('Your session expired for inactivity. Please sign in again.');
    }, msRemaining);

    return () => window.clearTimeout(timer);
  }, [user, logout]);

  const login = useCallback(async (email, password) => {
    setAuthError('');
    const result = await apiLogin(email, password);
    setUser(result.user);
    return result;
  }, []);

  const clearAuthError = useCallback(() => {
    setAuthError('');
  }, []);

  const value = useMemo(
    () => ({
      user,
      role: user?.role || null,
      tenant,
      isAuthenticated: Boolean(user),
      loading: initializing || tenantLoading,
      authError,
      clearAuthError,
      login,
      logout: () => logout(''),
    }),
    [user, tenant, initializing, tenantLoading, authError, clearAuthError, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
