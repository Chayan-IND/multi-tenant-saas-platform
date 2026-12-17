import React from 'react';
import styled from 'styled-components';
import { ArrowRight, Building2 } from 'lucide-react';
import BeamsBackground from '../components/ui/BeamsBackground';
import { PopBlock } from '../components/ui/PopIn';
import WordPullUp from '../components/ui/WordPullUp';
import { VALID_TENANTS } from '../data/tenants';
import { getTenantSwitchUrl } from '../utils/getTenant';

const Center = styled.div`
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
`;

const Card = styled(PopBlock)`
  width: 100%;
  max-width: 520px;
  background: rgba(255, 255, 255, 0.94);
  backdrop-filter: blur(16px);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-lg);
  padding: 36px 30px;
  display: flex;
  flex-direction: column;
  gap: 18px;
  text-align: center;
`;

const IconWrap = styled.div`
  width: 56px;
  height: 56px;
  margin: 0 auto;
  border-radius: 16px;
  background: var(--primary-soft);
  color: var(--primary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
`;

const TitleWrap = styled.div`
  h1 {
    font-size: 24px;
    font-weight: 700;
  }
`;

const Description = styled.p`
  font-size: 14.5px;
  color: var(--muted);
  line-height: 1.55;
`;

const WorkspaceList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 6px;
  text-align: left;
`;

const WorkspaceCard = styled.a`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding: 14px 16px;
  border-radius: var(--radius);
  border: 1px solid var(--border);
  background: var(--bg);
  transition: border-color 150ms ease, transform 150ms ease, background-color 150ms ease;

  &:hover {
    border-color: ${({ $color }) => $color};
    background: var(--surface-subtle);
    transform: translateY(-1px);
  }
`;

const Left = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`;

const Emoji = styled.span`
  width: 40px;
  height: 40px;
  border-radius: 10px;
  background: var(--surface);
  border: 1px solid var(--border);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
`;

const Name = styled.div`
  font-weight: 700;
  font-size: 15px;
  color: var(--text);
`;

const Slug = styled.div`
  font-size: 12.5px;
  color: var(--muted);
`;

export default function WorkspaceNotFound({ slug }) {
  return (
    <BeamsBackground primaryColor="#4F46E5" accentColor="#06B6D4">
      <Center>
        <Card>
          <IconWrap aria-hidden="true">
            <Building2 size={26} />
          </IconWrap>
          <TitleWrap>
            <WordPullUp as="h1" words="Workspace not found" stagger={0.06} />
          </TitleWrap>
          <Description>
            We couldn&apos;t find a TenantOS workspace matching <strong>&ldquo;{slug}&rdquo;</strong>.
            Choose one of the active demo workspaces below to continue.
          </Description>

          <WorkspaceList>
            {VALID_TENANTS.map((t) => (
              <WorkspaceCard key={t.slug} href={getTenantSwitchUrl(t.slug, '/login')} $color={t.primary}>
                <Left>
                  <Emoji aria-hidden="true">{t.logo}</Emoji>
                  <div>
                    <Name>{t.name}</Name>
                    <Slug>{t.slug}.localhost · {t.tagline}</Slug>
                  </div>
                </Left>
                <ArrowRight size={17} style={{ color: t.primary }} aria-hidden="true" />
              </WorkspaceCard>
            ))}
          </WorkspaceList>
        </Card>
      </Center>
    </BeamsBackground>
  );
}
