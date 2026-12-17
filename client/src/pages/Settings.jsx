import React, { useEffect, useState } from 'react';
import styled from 'styled-components';
import { Activity, Check, Palette, RotateCcw, Save } from 'lucide-react';
import { resetBranding, updateBranding } from '../api/client';
import ConfirmDialog from '../components/ConfirmDialog';
import TenantLogo from '../components/TenantLogo';
import { useToast } from '../components/Toast';
import { PopBlock } from '../components/ui/PopIn';
import WordPullUp from '../components/ui/WordPullUp';
import { useTenant } from '../context/TenantContext';
import { normalizeHex } from '../styles/theme';

const Page = styled.div`
  display: grid;
  grid-template-columns: 1.2fr 0.8fr;
  gap: 22px;
  align-items: start;
  animation: fadeIn 200ms ease;

  @media (max-width: 960px) {
    grid-template-columns: 1fr;
  }
`;

const Panel = styled.section`
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 18px;
  box-shadow: var(--shadow-xs);
`;

const SideStack = styled.div`
  display: flex;
  flex-direction: column;
  gap: 20px;
`;

const Header = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;

  h2 {
    font-size: 18px;
    font-weight: 700;
  }

  p {
    font-size: 13.5px;
    color: var(--muted);
  }
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const Field = styled.div`
  display: flex;
  flex-direction: column;
  gap: 7px;
`;

const Label = styled.label`
  font-size: 13px;
  font-weight: 600;
  color: var(--text-secondary);
`;

const Input = styled.input`
  width: 100%;
  padding: 10px 12px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
  background: var(--bg);
  color: var(--text);
  font-size: 14px;

  &:focus {
    outline: none;
    border-color: var(--primary);
    box-shadow: 0 0 0 3px var(--primary-ring);
  }
`;

const EmojiBar = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
`;

const EmojiBtn = styled.button`
  width: 36px;
  height: 36px;
  border-radius: var(--radius-sm);
  border: 1px solid ${({ $active }) => ($active ? 'var(--primary)' : 'var(--border)')};
  background: ${({ $active }) => ($active ? 'var(--primary-soft)' : 'var(--bg)')};
  font-size: 18px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: transform 120ms ease, border-color 150ms ease;

  &:hover {
    transform: translateY(-1px);
    border-color: var(--primary);
  }
`;

const ColorGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;

  @media (max-width: 540px) {
    grid-template-columns: 1fr;
  }
`;

const ColorInputRow = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
`;

const ColorPicker = styled.input`
  width: 44px;
  height: 40px;
  padding: 2px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
  background: var(--bg);
  cursor: pointer;
`;

const SwatchRow = styled.div`
  display: flex;
  align-items: center;
  gap: 7px;
  flex-wrap: wrap;
`;

const SwatchBtn = styled.button`
  width: 24px;
  height: 24px;
  border-radius: 6px;
  border: 2px solid ${({ $active }) => ($active ? 'var(--text)' : 'transparent')};
  background-color: ${({ $color }) => $color};
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: #ffffff;
  transition: transform 120ms ease;

  &:hover {
    transform: scale(1.1);
  }
`;

const Actions = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  padding-top: 10px;
  border-top: 1px solid var(--border);
`;

const ResetBtn = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 9.5px 15px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--text-secondary);
  font-size: 13.5px;
  font-weight: 600;
  cursor: pointer;

  &:hover:not(:disabled) {
    background: var(--surface-subtle);
    color: var(--text);
  }
`;

const SaveBtn = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 18px;
  border-radius: var(--radius-sm);
  border: none;
  background: var(--primary);
  color: var(--on-primary);
  font-size: 13.5px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 150ms ease;

  &:hover:not(:disabled) {
    background: var(--primary-hover);
  }

  &:disabled {
    opacity: 0.65;
    cursor: not-allowed;
  }
`;

const PreviewBox = styled.div`
  border-radius: var(--radius);
  border: 1px solid var(--border);
  background: var(--bg);
  overflow: hidden;
`;

const PreviewBanner = styled.div`
  padding: 18px;
  background: linear-gradient(135deg, var(--primary-soft), var(--accent-soft));
  border-bottom: 1px solid var(--border);
  display: flex;
  align-items: center;
  gap: 12px;
`;

const PreviewBody = styled.div`
  padding: 16px 18px;
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const PreviewButtonRow = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
`;

const PreviewPrimaryBtn = styled.span`
  padding: 7px 13px;
  border-radius: 7px;
  background: var(--primary);
  color: var(--on-primary);
  font-size: 12.5px;
  font-weight: 600;
`;

const PreviewAccentTag = styled.span`
  padding: 6px 11px;
  border-radius: 7px;
  background: var(--accent-soft);
  color: var(--text);
  border: 1px solid rgba(var(--accent-rgb), 0.35);
  font-size: 12.5px;
  font-weight: 600;
`;

const UsageHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
`;

const PlanBadge = styled.span`
  padding: 4px 10px;
  border-radius: 6px;
  background: var(--primary-soft);
  color: var(--primary);
  font-size: 12px;
  font-weight: 600;
`;

const UsageMetric = styled.div`
  font-family: 'Plus Jakarta Sans', 'Inter', sans-serif;
  font-size: 24px;
  font-weight: 700;
  color: var(--text);
  font-variant-numeric: tabular-nums;

  span {
    font-size: 13.5px;
    font-weight: 500;
    color: var(--muted);
  }
`;

const ProgressTrack = styled.div`
  width: 100%;
  height: 10px;
  border-radius: 999px;
  background: var(--surface-subtle);
  overflow: hidden;
`;

const ProgressFill = styled.div`
  height: 100%;
  width: ${({ $pct }) => `${$pct}%`};
  border-radius: 999px;
  background: linear-gradient(90deg, var(--primary), var(--accent));
`;

const EMOJI_PRESETS = ['🚀', '🌍', '⚡', '💎', '🛡️', '🌿', '🔥', '🧭'];
const PRIMARY_SWATCHES = ['#4F46E5', '#059669', '#2563EB', '#7C3AED', '#E11D48', '#D97706'];
const ACCENT_SWATCHES = ['#06B6D4', '#0EA5E9', '#14B8A6', '#8B5CF6', '#F59E0B', '#EC4899'];

export default function Settings() {
  const { savedTenant, updateTenantLocal, setPreviewBranding, clearPreviewBranding } = useTenant();
  const toast = useToast();

  const [name, setName] = useState(savedTenant?.name || '');
  const [tagline, setTagline] = useState(savedTenant?.tagline || '');
  const [logo, setLogo] = useState(savedTenant?.logo || '🚀');
  const [primary, setPrimary] = useState(savedTenant?.primary || '#4F46E5');
  const [accent, setAccent] = useState(savedTenant?.accent || '#06B6D4');
  const [saving, setSaving] = useState(false);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [formError, setFormError] = useState('');

  // Sync form state when savedTenant loads or resets
  useEffect(() => {
    if (!savedTenant) return;
    setName(savedTenant.name || '');
    setTagline(savedTenant.tagline || '');
    setLogo(savedTenant.logo || '🚀');
    setPrimary(savedTenant.primary || '#4F46E5');
    setAccent(savedTenant.accent || '#06B6D4');
  }, [savedTenant]);

  // Apply live preview instantly to entire app via TenantContext
  useEffect(() => {
    setPreviewBranding({
      name: name || savedTenant?.name,
      tagline,
      logo: logo || savedTenant?.logo,
      primary: normalizeHex(primary, savedTenant?.primary),
      accent: normalizeHex(accent, savedTenant?.accent),
    });
  }, [name, tagline, logo, primary, accent, savedTenant, setPreviewBranding]);

  // Clear unsaved preview if Admin leaves without saving
  useEffect(() => {
    return () => {
      clearPreviewBranding();
    };
  }, [clearPreviewBranding]);

  const handleSave = async (e) => {
    e.preventDefault();
    const cleanName = name.trim();
    if (!cleanName) {
      setFormError('Workspace name is required.');
      return;
    }

    setFormError('');
    setSaving(true);
    try {
      const updated = await updateBranding({
        name: cleanName,
        tagline: tagline.trim(),
        logo: logo.trim() || '🏢',
        primary: normalizeHex(primary, savedTenant?.primary),
        accent: normalizeHex(accent, savedTenant?.accent),
      });
      updateTenantLocal(updated);
      toast.success('Workspace branding saved');
    } catch (err) {
      setFormError(err?.message || 'Unable to save branding.');
      toast.error(err?.message || 'Failed to save branding.');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    setSaving(true);
    try {
      const defaults = await resetBranding();
      updateTenantLocal(defaults);
      setResetConfirmOpen(false);
      toast.success('Branding reset to workspace defaults');
    } catch (err) {
      toast.error(err?.message || 'Unable to reset branding.');
      setResetConfirmOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const apiUsed = savedTenant?.apiUsed ?? 1248;
  const apiLimit = savedTenant?.apiLimit ?? 10000;
  const usagePct = Math.min(100, Math.round((apiUsed / apiLimit) * 100));

  return (
    <Page>
      <PopBlock delay={0.02}>
        <Panel>
          <Header>
            <WordPullUp as="h2" words="Workspace Branding & Theme" stagger={0.055} />
            <p>
              Customize your organization&apos;s identity. Changes preview live across the workspace and
              persist per tenant.
            </p>
          </Header>

        <Form onSubmit={handleSave} noValidate>
          <Field>
            <Label htmlFor="ws-name">Workspace Name</Label>
            <Input
              id="ws-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Acme Corp"
              maxLength={60}
              required
            />
          </Field>

          <Field>
            <Label htmlFor="ws-tagline">Tagline</Label>
            <Input
              id="ws-tagline"
              type="text"
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              placeholder="Product & Platform Engineering"
              maxLength={90}
            />
          </Field>

          <Field>
            <Label htmlFor="ws-logo">Logo (Emoji or Image URL)</Label>
            <Input
              id="ws-logo"
              type="text"
              value={logo}
              onChange={(e) => setLogo(e.target.value)}
              placeholder="🚀 or https://..."
            />
            <EmojiBar aria-label="Quick emoji presets">
              {EMOJI_PRESETS.map((emoji) => (
                <EmojiBtn
                  key={emoji}
                  type="button"
                  $active={logo === emoji}
                  onClick={() => setLogo(emoji)}
                  aria-label={`Use ${emoji} logo`}
                >
                  {emoji}
                </EmojiBtn>
              ))}
            </EmojiBar>
          </Field>

          <ColorGrid>
            <Field>
              <Label htmlFor="ws-primary">Primary Brand Color</Label>
              <ColorInputRow>
                <ColorPicker
                  id="ws-primary-picker"
                  type="color"
                  value={normalizeHex(primary)}
                  onChange={(e) => setPrimary(e.target.value)}
                  aria-label="Pick primary color"
                />
                <Input
                  id="ws-primary"
                  type="text"
                  value={primary}
                  onChange={(e) => setPrimary(e.target.value)}
                  maxLength={7}
                  style={{ fontFamily: 'JetBrains Mono, monospace' }}
                />
              </ColorInputRow>
              <SwatchRow>
                {PRIMARY_SWATCHES.map((hex) => (
                  <SwatchBtn
                    key={hex}
                    type="button"
                    $color={hex}
                    $active={primary.toLowerCase() === hex.toLowerCase()}
                    onClick={() => setPrimary(hex)}
                    aria-label={`Select primary color ${hex}`}
                  >
                    {primary.toLowerCase() === hex.toLowerCase() && <Check size={13} />}
                  </SwatchBtn>
                ))}
              </SwatchRow>
            </Field>

            <Field>
              <Label htmlFor="ws-accent">Accent Color</Label>
              <ColorInputRow>
                <ColorPicker
                  id="ws-accent-picker"
                  type="color"
                  value={normalizeHex(accent)}
                  onChange={(e) => setAccent(e.target.value)}
                  aria-label="Pick accent color"
                />
                <Input
                  id="ws-accent"
                  type="text"
                  value={accent}
                  onChange={(e) => setAccent(e.target.value)}
                  maxLength={7}
                  style={{ fontFamily: 'JetBrains Mono, monospace' }}
                />
              </ColorInputRow>
              <SwatchRow>
                {ACCENT_SWATCHES.map((hex) => (
                  <SwatchBtn
                    key={hex}
                    type="button"
                    $color={hex}
                    $active={accent.toLowerCase() === hex.toLowerCase()}
                    onClick={() => setAccent(hex)}
                    aria-label={`Select accent color ${hex}`}
                  >
                    {accent.toLowerCase() === hex.toLowerCase() && <Check size={13} />}
                  </SwatchBtn>
                ))}
              </SwatchRow>
            </Field>
          </ColorGrid>

          {formError && (
            <p role="alert" style={{ color: 'var(--danger-text)', fontSize: '13px', fontWeight: 500 }}>
              {formError}
            </p>
          )}

          <Actions>
            <ResetBtn
              type="button"
              onClick={() => setResetConfirmOpen(true)}
              disabled={saving}
            >
              <RotateCcw size={15} />
              <span>Reset to Default</span>
            </ResetBtn>

            <SaveBtn type="submit" disabled={saving}>
              <Save size={15} />
              <span>{saving ? 'Saving...' : 'Save Branding'}</span>
            </SaveBtn>
          </Actions>
        </Form>
      </Panel>
      </PopBlock>

      <PopBlock delay={0.1}>
        <SideStack>
        <Panel>
          <Header>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Palette size={17} style={{ color: 'var(--primary)' }} />
              <h2>Live Preview</h2>
            </div>
            <p>Updates immediately as you adjust colors or identity.</p>
          </Header>

          <PreviewBox>
            <PreviewBanner>
              <TenantLogo logo={logo} name={name || 'Workspace'} size={42} />
              <div>
                <div style={{ fontWeight: 700, fontSize: '15px', color: 'var(--text)' }}>
                  {name || 'Workspace Name'}
                </div>
                <div style={{ fontSize: '12px', color: 'var(--muted)' }}>
                  {tagline || 'Team Workspace'}
                </div>
              </div>
            </PreviewBanner>
            <PreviewBody>
              <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                Buttons, active navigation states, focus rings, and chart series inherit your tenant
                CSS variables automatically.
              </div>
              <PreviewButtonRow>
                <PreviewPrimaryBtn>Primary Action</PreviewPrimaryBtn>
                <PreviewAccentTag>Accent Highlight</PreviewAccentTag>
              </PreviewButtonRow>
            </PreviewBody>
          </PreviewBox>
        </Panel>

        <Panel>
          <UsageHeader>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Activity size={17} style={{ color: 'var(--primary)' }} />
              <h2 style={{ fontSize: '17px', fontWeight: 700 }}>Plan and Usage</h2>
            </div>
            <PlanBadge>{savedTenant?.plan || 'Growth Plan'}</PlanBadge>
          </UsageHeader>

          <UsageMetric className="tabular-nums">
            {apiUsed.toLocaleString()} <span>/ {apiLimit.toLocaleString()} requests this month</span>
          </UsageMetric>

          <ProgressTrack role="progressbar" aria-valuenow={usagePct} aria-valuemin={0} aria-valuemax={100}>
            <ProgressFill $pct={usagePct} />
          </ProgressTrack>

          <p style={{ fontSize: '12.5px', color: 'var(--muted)', lineHeight: 1.5 }}>
            Read-only metered API quota placeholder for future billing integration. Current usage is{' '}
            <strong className="tabular-nums">{usagePct}%</strong> of your monthly allocation.
          </p>
        </Panel>
      </SideStack>
      </PopBlock>

      <ConfirmDialog
        open={resetConfirmOpen}
        title="Reset workspace branding"
        message="Restore the default workspace name, logo, and brand color palette?"
        confirmLabel="Reset to Default"
        danger={false}
        loading={saving}
        onConfirm={handleReset}
        onCancel={() => setResetConfirmOpen(false)}
      />
    </Page>
  );
}
