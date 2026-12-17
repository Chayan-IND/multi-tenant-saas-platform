import React from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { Compass } from 'lucide-react';
import BeamsBackground from '../components/ui/BeamsBackground';
import { PopBlock } from '../components/ui/PopIn';
import WordPullUp from '../components/ui/WordPullUp';
import { useAuth } from '../context/AuthContext';
import { useTenant } from '../context/TenantContext';

const Center = styled.div`
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
`;

const Card = styled(PopBlock)`
  max-width: 440px;
  width: 100%;
  background: rgba(255, 255, 255, 0.94);
  backdrop-filter: blur(16px);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  padding: 36px 28px;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
  box-shadow: var(--shadow-lg);
`;

const Code = styled.div`
  font-family: 'Plus Jakarta Sans', 'Inter', sans-serif;
  font-size: 44px;
  font-weight: 800;
  color: var(--primary);
  line-height: 1;
`;

const Btn = styled.button`
  margin-top: 6px;
  padding: 10px 18px;
  border-radius: var(--radius-sm);
  border: none;
  background: var(--primary);
  color: var(--on-primary);
  font-weight: 600;
  font-size: 13.5px;
  cursor: pointer;

  &:hover {
    background: var(--primary-hover);
  }
`;

export default function NotFound() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { tenant } = useTenant();

  return (
    <BeamsBackground
      primaryColor={tenant?.primary || '#4F46E5'}
      accentColor={tenant?.accent || '#06B6D4'}
    >
      <Center>
        <Card>
          <Compass size={32} style={{ color: 'var(--primary)' }} aria-hidden="true" />
          <Code>404</Code>
          <WordPullUp as="h1" words="Page not found" style={{ fontSize: '20px', fontWeight: 700 }} />
          <p style={{ fontSize: '14px', color: 'var(--muted)' }}>
            The route you requested doesn&apos;t exist in this workspace.
          </p>
          <Btn type="button" onClick={() => navigate(isAuthenticated ? '/dashboard' : '/login')}>
            {isAuthenticated ? 'Return to Dashboard' : 'Go to Sign In'}
          </Btn>
        </Card>
      </Center>
    </BeamsBackground>
  );
}
