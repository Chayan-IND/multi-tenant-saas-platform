import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { getTenantConfig, peekTenantConfig } from '../api/client';
import { getTenantSlug, getTenantSwitchUrl, isKnownTenant, setStoredTenantSlug } from '../utils/getTenant';

const TenantContext = createContext(null);

function updatePageFavicon(logo) {
  if (typeof document === 'undefined' || !logo) return;
  let link = document.querySelector("link[rel~='icon']");
  if (!link) {
    link = document.createElement('link');
    link.rel = 'icon';
    document.head.appendChild(link);
  }
  const isImageUrl = /^https?:\/\/|^data:image\//i.test(logo);
  if (isImageUrl) {
    link.href = logo;
  } else {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><text y="50%" x="50%" dominant-baseline="central" text-anchor="middle" font-size="48">${logo}</text></svg>`;
    link.href = `data:image/svg+xml,${encodeURIComponent(svg)}`;
  }
}

export function TenantProvider({ children }) {
  const initialSlug = getTenantSlug();
  const initialKnown = isKnownTenant(initialSlug);

  const [tenantSlug, setTenantSlug] = useState(initialSlug);
  const [tenant, setTenant] = useState(() => (initialKnown ? peekTenantConfig(initialSlug) : null));
  const [previewBranding, setPreviewBranding] = useState(null);
  const [loading, setLoading] = useState(false);
  const [notFound, setNotFound] = useState(!initialKnown);

  const loadTenant = useCallback(async () => {
    const slug = getTenantSlug();
    setTenantSlug(slug);

    if (!isKnownTenant(slug)) {
      setTenant(null);
      setNotFound(true);
      setLoading(false);
      document.title = 'Workspace Not Found — TenantOS';
      return;
    }

    setNotFound(false);
    const instant = peekTenantConfig(slug);
    if (instant) {
      setTenant(instant);
    }

    try {
      const config = await getTenantConfig();
      setTenant(config);
    } catch {
      setNotFound(true);
      setTenant(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTenant();
  }, [loadTenant]);

  /**
   * Instant tenant switcher:
   * - Uses real subdomain navigation when running on *.localhost.
   * - Otherwise switches tenant slug, URL ?tenant= param, branding, and CSS vars instantly
   *   without a slow full-browser reload or loading skeleton box.
   */
  const switchTenant = useCallback((targetSlug, targetPath = '/login') => {
    if (typeof window === 'undefined') return;
    const hostname = window.location.hostname.toLowerCase();
    if (hostname === 'localhost' || hostname.endsWith('.localhost')) {
      window.location.assign(getTenantSwitchUrl(targetSlug, targetPath));
      return;
    }

    const normalized = String(targetSlug || 'acme').trim().toLowerCase();
    setStoredTenantSlug(normalized);

    const url = new URL(window.location.href);
    url.searchParams.set('tenant', normalized);
    window.history.replaceState({}, '', `${url.pathname}${url.search}`);

    setPreviewBranding(null);
    setTenantSlug(normalized);
    if (isKnownTenant(normalized)) {
      setNotFound(false);
      setTenant(peekTenantConfig(normalized));
    } else {
      setNotFound(true);
      setTenant(null);
    }
  }, []);

  const effectiveTenant = useMemo(() => {
    if (!tenant) return null;
    if (!previewBranding) return tenant;
    return { ...tenant, ...previewBranding };
  }, [tenant, previewBranding]);

  // Keep page title and favicon synchronized with active tenant
  useEffect(() => {
    if (effectiveTenant) {
      document.title = `${effectiveTenant.name} — TenantOS Workspace`;
      updatePageFavicon(effectiveTenant.logo);
    }
  }, [effectiveTenant]);

  const updateTenantLocal = useCallback((nextConfig) => {
    setTenant(nextConfig);
    setPreviewBranding(null);
  }, []);

  const clearPreviewBranding = useCallback(() => {
    setPreviewBranding(null);
  }, []);

  const value = useMemo(
    () => ({
      tenantSlug,
      tenant: effectiveTenant,
      savedTenant: tenant,
      loading,
      notFound,
      refreshTenant: loadTenant,
      switchTenant,
      updateTenantLocal,
      setPreviewBranding,
      clearPreviewBranding,
    }),
    [
      tenantSlug,
      effectiveTenant,
      tenant,
      loading,
      notFound,
      loadTenant,
      switchTenant,
      updateTenantLocal,
      clearPreviewBranding,
    ]
  );

  return <TenantContext.Provider value={value}>{children}</TenantContext.Provider>;
}

export function useTenant() {
  const ctx = useContext(TenantContext);
  if (!ctx) {
    throw new Error('useTenant must be used inside TenantProvider');
  }
  return ctx;
}
