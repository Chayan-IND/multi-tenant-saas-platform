import { createGlobalStyle } from 'styled-components';

export const GlobalStyle = createGlobalStyle`
  :root {
    --primary: #4F46E5;
    --primary-rgb: 79, 70, 229;
    --primary-hover: #4338CA;
    --primary-soft: #EEF2FF;
    --primary-ring: rgba(79, 70, 229, 0.25);
    --on-primary: #FFFFFF;
    --accent: #06B6D4;
    --accent-rgb: 6, 182, 212;
    --accent-soft: #ECFEFF;
    --bg: #F6F8FC;
    --surface: #FFFFFF;
    --surface-subtle: #F1F5F9;
    --surface-hover: #F8FAFC;
    --text: #0F172A;
    --text-secondary: #334155;
    --muted: #64748B;
    --border: #E2E8F0;
    --border-strong: #CBD5E1;
    --radius: 12px;
    --radius-sm: 8px;
    --radius-lg: 16px;
    --shadow-xs: 0 1px 2px rgba(15, 23, 42, 0.04);
    --shadow-sm: 0 1px 3px rgba(15, 23, 42, 0.06), 0 1px 2px rgba(15, 23, 42, 0.04);
    --shadow-md: 0 10px 25px -5px rgba(15, 23, 42, 0.08), 0 4px 10px -4px rgba(15, 23, 42, 0.04);
    --shadow-lg: 0 20px 40px -12px rgba(15, 23, 42, 0.14);
    --success: #16A34A;
    --success-soft: #DCFCE7;
    --success-text: #15803D;
    --warning: #D97706;
    --warning-soft: #FEF3C7;
    --warning-text: #B45309;
    --danger: #DC2626;
    --danger-soft: #FEE2E2;
    --danger-text: #B91C1C;
    --info: #0284C7;
    --info-soft: #E0F2FE;
    --info-text: #0369A1;
  }

  *, *::before, *::after {
    box-sizing: border-box;
  }

  html, body {
    margin: 0;
    padding: 0;
    min-height: 100%;
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    font-size: 15px;
    line-height: 1.55;
    background-color: var(--bg);
    color: var(--text);
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
    transition: background-color 180ms ease, color 180ms ease;
  }

  h1, h2, h3, h4 {
    font-family: 'Plus Jakarta Sans', 'Inter', sans-serif;
    margin: 0;
    color: var(--text);
    letter-spacing: -0.02em;
    text-wrap: balance;
  }

  p {
    margin: 0;
  }

  button, input, select, textarea {
    font-family: inherit;
    font-size: inherit;
  }

  a {
    color: inherit;
    text-decoration: none;
  }

  /* Clear accessible focus ring using tenant primary color */
  :focus-visible {
    outline: 2px solid var(--primary);
    outline-offset: 2px;
  }

  .tabular-nums {
    font-variant-numeric: tabular-nums;
  }

  @keyframes fadeIn {
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  }

  @keyframes slideUp {
    from {
      opacity: 0;
      transform: translateY(8px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  @keyframes shimmer {
    0% {
      background-position: -400px 0;
    }
    100% {
      background-position: 400px 0;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
    }
  }
`;
