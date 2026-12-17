import React, { createContext, useContext, useEffect, useMemo } from 'react';
import { applyCssTheme } from '../styles/theme';
import { useTenant } from './TenantContext';

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const { tenant } = useTenant();

  // Always enforce the bright light theme across all tenants and sessions
  const mode = 'light';

  useEffect(() => {
    applyCssTheme({
      primary: tenant?.primary || '#4F46E5',
      accent: tenant?.accent || '#06B6D4',
      mode: 'light',
    });
  }, [tenant?.primary, tenant?.accent]);

  const value = useMemo(
    () => ({
      mode,
      isDark: false,
    }),
    []
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used inside ThemeProvider');
  }
  return ctx;
}
