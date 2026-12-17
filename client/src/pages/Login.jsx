import React, { useEffect, useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import styled from 'styled-components';
import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  Layers,
  Lock,
  Mail,
  Palette,
  ShieldCheck,
  Users,
} from 'lucide-react';
import TenantLogo from '../components/TenantLogo';
import { useToast } from '../components/Toast';
import BeamsBackground from '../components/ui/BeamsBackground';
import { PopBlock, PopContainer, PopItem } from '../components/ui/PopIn';
import WordPullUp from '../components/ui/WordPullUp';
import { useAuth } from '../context/AuthContext';
import { useTenant } from '../context/TenantContext';
import { getTenantSwitchUrl } from '../utils/getTenant';

const Container = styled.div`
  max-width: 1200px;
  width: 100%;
  margin: 0 auto;
  padding: 22px 24px 40px;
  min-height: 100vh;
  display: flex;
  flex-direction: column;

  @media (max-width: 640px) {
    padding: 16px 16px 32px;
  }
`;

const TopBar = styled(motion.header)`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
`;

const PlatformMark = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 10px;
  font-family: 'Plus Jakarta Sans', 'Inter', sans-serif;
  font-size: 16px;
  font-weight: 700;
  color: var(--text);
  margin-left: 0px;
  margin-top: 2px;
  height: 33.7857px;
  width: 219.679px;
`;

const MarkDot = styled.span`
  width: 10px;
  height: 10px;
  border-radius: 3px;
  background: linear-gradient(135deg, var(--primary), var(--accent));
`;

const PlatformName = styled.span`
  width: 196.69px;
  height: 25.7976px;
  font-family: Verdana;
  padding-right: 0px;
  padding-left: 0px;
  margin-left: 0px;
  margin-top: 4px;
`;

const SwitcherGroup = styled.nav`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px;
  background: rgba(255, 255, 255, 0.88);
  backdrop-filter: blur(10px);
  border: 1px solid var(--border);
  border-radius: 11px;
  box-shadow: var(--shadow-xs);
`;

const SwitchLink = styled.a`
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 7px 14px;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 600;
  white-space: nowrap;
  color: ${({ $active }) => ($active ? 'var(--on-primary)' : 'var(--text-secondary)')};
  background: ${({ $active }) => ($active ? 'var(--primary)' : 'transparent')};
  transition: background-color 150ms ease, color 150ms ease, transform 150ms ease;

  &:hover {
    background: ${({ $active }) => ($active ? 'var(--primary-hover)' : 'var(--surface-subtle)')};
    transform: translateY(-1px);
  }
`;

const SplitGrid = styled.main`
  flex: 1;
  display: grid;
  grid-template-columns: 1.12fr 0.88fr;
  gap: 44px;
  align-items: center;
  padding: 32px 0 12px;

  @media (max-width: 980px) {
    grid-template-columns: 1fr;
    gap: 28px;
    padding: 24px 0 8px;
  }
`;

const LeftShowcase = styled.section`
  display: flex;
  flex-direction: column;
  gap: 22px;
`;

const Eyebrow = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  align-self: flex-start;
  padding: 6px 12px;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.86);
  border: 1px solid rgba(var(--primary-rgb), 0.22);
  color: var(--primary);
  font-size: 12.5px;
  font-weight: 600;
  box-shadow: var(--shadow-xs);
`;

const HeroHeadlineWrap = styled.div`
  h1 {
    font-family: 'Plus Jakarta Sans', 'Inter', sans-serif;
    font-size: clamp(2rem, 3.6vw, 3.05rem);
    font-weight: 800;
    line-height: 1.12;
    letter-spacing: -0.03em;
    color: var(--text);
  }
`;

const HeroDescriptionWrap = styled.div`
  max-width: 560px;

  p {
    font-size: 15.5px;
    line-height: 1.65;
    color: var(--text-secondary);
    font-weight: 450;
  }
`;

const FeatureGrid = styled(PopContainer)`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
  margin-top: 4px;

  @media (max-width: 580px) {
    grid-template-columns: 1fr;
  }
`;

const FeatureBox = styled(PopItem)`
  background: rgba(255, 255, 255, 0.88);
  backdrop-filter: blur(12px);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 16px 17px;
  display: flex;
  flex-direction: column;
  gap: 9px;
  box-shadow: var(--shadow-xs);
  transition: transform 180ms cubic-bezier(0.16, 1, 0.3, 1),
    border-color 180ms ease,
    box-shadow 180ms ease;

  &:hover {
    transform: translateY(-2px);
    border-color: rgba(var(--primary-rgb), 0.35);
    box-shadow: var(--shadow-sm);
  }
`;

const FeatureTop = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
`;

const FeatureIcon = styled.div`
  width: 34px;
  height: 34px;
  min-width: 34px;
  border-radius: 9px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: ${({ $tone }) =>
    $tone === 'accent'
      ? 'var(--accent-soft)'
      : $tone === 'success'
      ? 'var(--success-soft)'
      : $tone === 'warning'
      ? 'var(--warning-soft)'
      : 'var(--primary-soft)'};
  color: ${({ $tone }) =>
    $tone === 'accent'
      ? 'var(--info-text)'
      : $tone === 'success'
      ? 'var(--success-text)'
      : $tone === 'warning'
      ? 'var(--warning-text)'
      : 'var(--primary)'};
`;

const FeatureTitle = styled.h3`
  font-size: 14px;
  font-weight: 700;
  color: var(--text);
`;

const FeatureText = styled.p`
  font-size: 12.5px;
  line-height: 1.5;
  color: var(--muted);
`;

const RightLoginWrap = styled.section`
  display: flex;
  justify-content: flex-end;

  @media (max-width: 980px) {
    justify-content: stretch;
  }
`;

const Card = styled(PopBlock)`
  width: 100%;
  max-width: 452px;
  background: rgba(255, 255, 255, 0.94);
  backdrop-filter: blur(18px);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-lg);
  padding: 30px;
  display: flex;
  flex-direction: column;
  gap: 20px;

  @media (max-width: 980px) {
    max-width: 100%;
  }

  @media (max-width: 480px) {
    padding: 22px 18px;
  }
`;

const BrandHeader = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 8px;
`;

const BrandTitleWrap = styled.div`
  h2 {
    font-size: 23px;
    font-weight: 700;
    color: var(--text);
  }
`;

const BrandSub = styled.p`
  font-size: 13.5px;
  color: var(--muted);
`;

const SubdomainTag = styled.span`
  font-family: 'JetBrains Mono', monospace;
  font-size: 11.5px;
  font-weight: 500;
  color: var(--primary);
  background: var(--primary-soft);
  padding: 3px 10px;
  border-radius: 6px;
`;

const AlertBox = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 11px 13px;
  border-radius: var(--radius-sm);
  background: var(--danger-soft);
  border: 1px solid rgba(220, 38, 38, 0.28);
  color: var(--danger-text);
  font-size: 13px;
  line-height: 1.45;
  font-weight: 500;
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 14px;
`;

const Field = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

const Label = styled.label`
  font-size: 13px;
  font-weight: 600;
  color: var(--text-secondary);
`;

const InputWrap = styled.div`
  position: relative;
  display: flex;
  align-items: center;
`;

const LeftIcon = styled.span`
  position: absolute;
  left: 12px;
  color: var(--muted);
  display: inline-flex;
  pointer-events: none;
`;

const Input = styled.input`
  width: 100%;
  padding: 10.5px 38px 10.5px 38px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
  background: var(--bg);
  color: var(--text);
  font-size: 14px;
  transition: border-color 150ms ease, box-shadow 150ms ease;

  &:focus {
    outline: none;
    border-color: var(--primary);
    box-shadow: 0 0 0 3px var(--primary-ring);
  }
`;

const TogglePwBtn = styled.button`
  position: absolute;
  right: 10px;
  border: none;
  background: transparent;
  color: var(--muted);
  cursor: pointer;
  padding: 4px;
  border-radius: 6px;
  display: inline-flex;

  &:hover {
    color: var(--text);
  }
`;

const SubmitBtn = styled.button`
  margin-top: 4px;
  width: 100%;
  padding: 11px 18px;
  border-radius: var(--radius-sm);
  border: none;
  background: var(--primary);
  color: var(--on-primary);
  font-size: 14.5px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  cursor: pointer;
  transition: background-color 150ms ease, transform 150ms ease, opacity 150ms ease;

  &:hover:not(:disabled) {
    background: var(--primary-hover);
    transform: translateY(-1px);
  }

  &:disabled {
    opacity: 0.65;
    cursor: not-allowed;
  }
`;

const DemoBox = styled.div`
  border-top: 1px solid var(--border);
  padding-top: 15px;
  display: flex;
  flex-direction: column;
  gap: 10px;
`;

const DemoTitle = styled.div`
  font-size: 12px;
  font-weight: 600;
  color: var(--muted);
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const DemoGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;

  @media (max-width: 420px) {
    grid-template-columns: 1fr;
  }
`;

const DemoBtn = styled.button`
  padding: 8px 10px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
  background: var(--bg);
  color: var(--text);
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 2px;
  text-align: left;
  transition: border-color 150ms ease, background-color 150ms ease, transform 150ms ease;

  &:hover {
    border-color: var(--primary);
    background: var(--primary-soft);
    transform: translateY(-1px);
  }

  span:last-child {
    font-size: 11px;
    font-weight: 400;
    color: var(--muted);
  }
`;

const PROJECT_HIGHLIGHTS = [
  {
    icon: Layers,
    tone: 'primary',
    title: 'Subdomain Workspace Isolation',
    description:
      'Every company receives its own private workspace, task board, and partitioned storage from one unified codebase.',
  },
  {
    icon: ShieldCheck,
    tone: 'success',
    title: 'Cross-Tenant Token Guard',
    description:
      'Session tokens bind strictly to the active tenant slug and reject cross-workspace access with instant 403 protection.',
  },
  {
    icon: Users,
    tone: 'accent',
    title: 'Role-Based Access Control',
    description:
      'Granular permissions tailor navigation, Kanban task editing, team invites, and settings for Admins, Managers, and Viewers.',
  },
  {
    icon: Palette,
    tone: 'warning',
    title: 'Live Brand Re-Theming',
    description:
      'Workspace administrators customize logos, titles, and CSS-variable color palettes with instant live preview.',
  },
];

export default function Login() {
  const { tenant, tenantSlug, switchTenant } = useTenant();
  const { isAuthenticated, login, authError, clearAuthError } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [switchKey, setSwitchKey] = useState(0);

  const from = location.state?.from?.pathname
    ? `${location.state.from.pathname}${location.state.from.search || ''}`
    : '/dashboard';

  useEffect(() => {
    if (authError) {
      setError(authError);
    }
  }, [authError]);

  if (isAuthenticated) {
    return <Navigate to={from} replace />;
  }

  const demoAccounts = [
    { role: 'Admin', email: `admin@${tenantSlug}.com`, password: 'Admin@123' },
    { role: 'Manager', email: `manager@${tenantSlug}.com`, password: 'Manager@123' },
    { role: 'Viewer', email: `viewer@${tenantSlug}.com`, password: 'Viewer@123' },
  ];

  const handleTenantSwitch = (e, targetSlug) => {
    e.preventDefault();
    clearAuthError();
    setError('');
    setEmail('');
    setPassword('');
    switchTenant(targetSlug, '/login');
    setSwitchKey((k) => k + 1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    clearAuthError();
    const cleanEmail = email.trim();
    if (!cleanEmail) {
      setError('Please enter your work email.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      const res = await login(cleanEmail, password);
      toast.success(`Signed in to ${res.tenant?.name || tenant?.name}`);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err?.message || 'Invalid credentials');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemoAccount = (acct) => {
    clearAuthError();
    setError('');
    setEmail(acct.email);
    setPassword(acct.password);
  };

  return (
    <BeamsBackground
      primaryColor={tenant?.primary || '#4F46E5'}
      accentColor={tenant?.accent || '#06B6D4'}
      intensity="strong"
    >
      <Container>
        <TopBar
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
        >
          <PlatformMark>
            <MarkDot aria-hidden="true" />
            <PlatformName>TenantOS Workspace</PlatformName>
          </PlatformMark>

          <SwitcherGroup aria-label="Switch workspace">
            <SwitchLink
              href={getTenantSwitchUrl('acme', '/login')}
              $active={tenantSlug === 'acme'}
              onClick={(e) => handleTenantSwitch(e, 'acme')}
            >
              <span aria-hidden="true">🚀</span>
              <span>Acme Corp</span>
            </SwitchLink>
            <SwitchLink
              href={getTenantSwitchUrl('globex', '/login')}
              $active={tenantSlug === 'globex'}
              onClick={(e) => handleTenantSwitch(e, 'globex')}
            >
              <span aria-hidden="true">🌍</span>
              <span>Globex Inc</span>
            </SwitchLink>
          </SwitcherGroup>
        </TopBar>

        <SplitGrid key={`${tenantSlug}-${switchKey}`}>
          <LeftShowcase>
            <PopBlock delay={0}>
              <Eyebrow>
                <span>Multi-Tenant B2B SaaS Task Platform</span>
              </Eyebrow>
            </PopBlock>

            <HeroHeadlineWrap>
              <WordPullUp
                as="h1"
                words="One unified platform. Private workspaces for every team."
                delay={0.03}
                stagger={0.035}
              />
            </HeroHeadlineWrap>

            <HeroDescriptionWrap>
              <WordPullUp
                as="p"
                words="TenantOS gives each organization a dedicated, brandable Kanban workspace on its own subdomain with isolated storage, role-based access control, and live theme customization."
                delay={0.12}
                stagger={0.015}
              />
            </HeroDescriptionWrap>

            <FeatureGrid delay={0.16} stagger={0.04}>
              {PROJECT_HIGHLIGHTS.map((item) => {
                const Icon = item.icon;
                return (
                  <FeatureBox key={item.title}>
                    <FeatureTop>
                      <FeatureIcon $tone={item.tone} aria-hidden="true">
                        <Icon size={17} />
                      </FeatureIcon>
                      <FeatureTitle>{item.title}</FeatureTitle>
                    </FeatureTop>
                    <FeatureText>{item.description}</FeatureText>
                  </FeatureBox>
                );
              })}
            </FeatureGrid>
          </LeftShowcase>

          <RightLoginWrap>
            <Card delay={0.05}>
              <BrandHeader>
                <TenantLogo logo={tenant?.logo} name={tenant?.name} size={54} />
                <BrandTitleWrap>
                  <WordPullUp
                    as="h2"
                    words={tenant?.name || 'TenantOS Workspace'}
                    delay={0.08}
                    stagger={0.04}
                  />
                </BrandTitleWrap>
                <BrandSub>{tenant?.tagline || 'Sign in to your team workspace'}</BrandSub>
                <SubdomainTag>{tenantSlug}.tenantos.workspace</SubdomainTag>
              </BrandHeader>

              {error && (
                <AlertBox role="alert">
                  <AlertCircle size={17} style={{ flexShrink: 0, marginTop: '1px' }} />
                  <span>{error}</span>
                </AlertBox>
              )}

              <Form onSubmit={handleSubmit} noValidate>
                <Field>
                  <Label htmlFor="login-email">Work email</Label>
                  <InputWrap>
                    <LeftIcon aria-hidden="true">
                      <Mail size={16} />
                    </LeftIcon>
                    <Input
                      id="login-email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={`admin@${tenantSlug}.com`}
                      disabled={submitting}
                      required
                    />
                  </InputWrap>
                </Field>

                <Field>
                  <Label htmlFor="login-password">Password</Label>
                  <InputWrap>
                    <LeftIcon aria-hidden="true">
                      <Lock size={16} />
                    </LeftIcon>
                    <Input
                      id="login-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      disabled={submitting}
                      required
                    />
                    <TogglePwBtn
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </TogglePwBtn>
                  </InputWrap>
                </Field>

                <SubmitBtn type="submit" disabled={submitting}>
                  <span>
                    {submitting ? 'Signing in...' : `Sign in to ${tenant?.name || 'Workspace'}`}
                  </span>
                  {!submitting && <ArrowRight size={16} aria-hidden="true" />}
                </SubmitBtn>
              </Form>

              <DemoBox>
                <DemoTitle>
                  <span>Demo accounts ({tenantSlug})</span>
                  <span>Click to fill</span>
                </DemoTitle>
                <DemoGrid>
                  {demoAccounts.map((acct) => (
                    <DemoBtn key={acct.role} type="button" onClick={() => fillDemoAccount(acct)}>
                      <span>{acct.role}</span>
                      <span>{acct.email.split('@')[0]}</span>
                    </DemoBtn>
                  ))}
                </DemoGrid>
              </DemoBox>
            </Card>
          </RightLoginWrap>
        </SplitGrid>
      </Container>
    </BeamsBackground>
  );
}
