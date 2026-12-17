/**
 * Dynamic CSS variable theming helpers for multi-tenant workspaces.
 * Every UI color comes from CSS custom properties applied on document.documentElement.
 */

export const LIGHT_SURFACE_TOKENS = {
  '--bg': '#F6F8FC',
  '--surface': '#FFFFFF',
  '--surface-subtle': '#F1F5F9',
  '--surface-hover': '#F8FAFC',
  '--text': '#0F172A',
  '--text-secondary': '#334155',
  '--muted': '#64748B',
  '--border': '#E2E8F0',
  '--border-strong': '#CBD5E1',
  '--radius': '12px',
  '--radius-sm': '8px',
  '--radius-lg': '16px',
  '--shadow-xs': '0 1px 2px rgba(15, 23, 42, 0.04)',
  '--shadow-sm': '0 1px 3px rgba(15, 23, 42, 0.06), 0 1px 2px rgba(15, 23, 42, 0.04)',
  '--shadow-md': '0 10px 25px -5px rgba(15, 23, 42, 0.08), 0 4px 10px -4px rgba(15, 23, 42, 0.04)',
  '--shadow-lg': '0 20px 40px -12px rgba(15, 23, 42, 0.14)',
  '--success': '#16A34A',
  '--success-soft': '#DCFCE7',
  '--success-text': '#15803D',
  '--warning': '#D97706',
  '--warning-soft': '#FEF3C7',
  '--warning-text': '#B45309',
  '--danger': '#DC2626',
  '--danger-soft': '#FEE2E2',
  '--danger-text': '#B91C1C',
  '--info': '#0284C7',
  '--info-soft': '#E0F2FE',
  '--info-text': '#0369A1',
};

export const DARK_SURFACE_TOKENS = {
  '--bg': '#0B1120',
  '--surface': '#111827',
  '--surface-subtle': '#1E293B',
  '--surface-hover': '#172033',
  '--text': '#F8FAFC',
  '--text-secondary': '#CBD5E1',
  '--muted': '#94A3B8',
  '--border': '#1E293B',
  '--border-strong': '#334155',
  '--radius': '12px',
  '--radius-sm': '8px',
  '--radius-lg': '16px',
  '--shadow-xs': '0 1px 2px rgba(0, 0, 0, 0.25)',
  '--shadow-sm': '0 2px 6px rgba(0, 0, 0, 0.35)',
  '--shadow-md': '0 12px 28px -6px rgba(0, 0, 0, 0.5)',
  '--shadow-lg': '0 24px 48px -12px rgba(0, 0, 0, 0.65)',
  '--success': '#22C55E',
  '--success-soft': 'rgba(34, 197, 94, 0.16)',
  '--success-text': '#4ADE80',
  '--warning': '#F59E0B',
  '--warning-soft': 'rgba(245, 158, 11, 0.16)',
  '--warning-text': '#FBBF24',
  '--danger': '#EF4444',
  '--danger-soft': 'rgba(239, 68, 68, 0.18)',
  '--danger-text': '#F87171',
  '--info': '#38BDF8',
  '--info-soft': 'rgba(56, 189, 248, 0.16)',
  '--info-text': '#7DD3FC',
};

export function normalizeHex(hex, fallback = '#4F46E5') {
  if (typeof hex !== 'string') return fallback;
  const cleaned = hex.trim();
  if (/^#[0-9A-Fa-f]{6}$/.test(cleaned)) return cleaned;
  if (/^#[0-9A-Fa-f]{3}$/.test(cleaned)) {
    const [, r, g, b] = cleaned;
    return `#${r}${r}${g}${g}${b}${b}`;
  }
  return fallback;
}

export function hexToRgb(hex) {
  const valid = normalizeHex(hex);
  const num = parseInt(valid.slice(1), 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

export function hexToHue(hex) {
  const { r: r255, g: g255, b: b255 } = hexToRgb(hex);
  const r = r255 / 255;
  const g = g255 / 255;
  const b = b255 / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;
  if (delta === 0) return 225;

  let hue = 0;
  if (max === r) {
    hue = ((g - b) / delta) % 6;
  } else if (max === g) {
    hue = (b - r) / delta + 2;
  } else {
    hue = (r - g) / delta + 4;
  }
  hue = Math.round(hue * 60);
  return hue < 0 ? hue + 360 : hue;
}

export function mixWithWhite(hex, whiteWeight = 0.88) {
  const { r, g, b } = hexToRgb(hex);
  const mix = (channel) => Math.round(channel * (1 - whiteWeight) + 255 * whiteWeight);
  return `rgb(${mix(r)}, ${mix(g)}, ${mix(b)})`;
}

export function darkenHex(hex, amount = 0.12) {
  const { r, g, b } = hexToRgb(hex);
  const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));
  const factor = 1 - amount;
  return `rgb(${clamp(r * factor)}, ${clamp(g * factor)}, ${clamp(b * factor)})`;
}

export function getReadableOnColor(hex) {
  const { r, g, b } = hexToRgb(hex);
  // Relative luminance formula (WCAG)
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.68 ? '#0F172A' : '#FFFFFF';
}

export function applyCssTheme({ primary, accent, mode = 'light' }) {
  const root = document.documentElement;
  const surfaceTokens = mode === 'dark' ? DARK_SURFACE_TOKENS : LIGHT_SURFACE_TOKENS;

  Object.entries(surfaceTokens).forEach(([key, value]) => {
    root.style.setProperty(key, value);
  });

  const safePrimary = normalizeHex(primary, '#4F46E5');
  const safeAccent = normalizeHex(accent, '#06B6D4');
  const pRgb = hexToRgb(safePrimary);
  const aRgb = hexToRgb(safeAccent);

  root.style.setProperty('--primary', safePrimary);
  root.style.setProperty('--primary-rgb', `${pRgb.r}, ${pRgb.g}, ${pRgb.b}`);
  root.style.setProperty('--primary-hover', darkenHex(safePrimary, 0.12));
  root.style.setProperty(
    '--primary-soft',
    mode === 'dark' ? `rgba(${pRgb.r}, ${pRgb.g}, ${pRgb.b}, 0.18)` : mixWithWhite(safePrimary, 0.89)
  );
  root.style.setProperty(
    '--primary-ring',
    `rgba(${pRgb.r}, ${pRgb.g}, ${pRgb.b}, 0.25)`
  );
  root.style.setProperty('--on-primary', getReadableOnColor(safePrimary));

  root.style.setProperty('--accent', safeAccent);
  root.style.setProperty('--accent-rgb', `${aRgb.r}, ${aRgb.g}, ${aRgb.b}`);
  root.style.setProperty(
    '--accent-soft',
    mode === 'dark' ? `rgba(${aRgb.r}, ${aRgb.g}, ${aRgb.b}, 0.18)` : mixWithWhite(safeAccent, 0.88)
  );

  root.setAttribute('data-theme', mode);
}
