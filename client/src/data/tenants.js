/**
 * Default tenant configurations for demo organizations.
 * Each tenant has isolated branding, colors, and plan metadata.
 */

export const DEFAULT_TENANTS = {
  acme: {
    id: 'acme',
    slug: 'acme',
    name: 'Acme Corp',
    tagline: 'Product & Platform Engineering',
    logo: '🚀',
    primary: '#4F46E5',
    accent: '#06B6D4',
    plan: 'Growth Plan',
    apiLimit: 10000,
    apiUsed: 1248,
  },
  globex: {
    id: 'globex',
    slug: 'globex',
    name: 'Globex Inc',
    tagline: 'Global Operations & Logistics',
    logo: '🌍',
    primary: '#059669',
    accent: '#0EA5E9',
    plan: 'Enterprise Plan',
    apiLimit: 25000,
    apiUsed: 4820,
  },
};

export const VALID_TENANTS = Object.values(DEFAULT_TENANTS);
