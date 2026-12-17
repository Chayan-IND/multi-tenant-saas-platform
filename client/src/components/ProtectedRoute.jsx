import React from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { can } from '../utils/permissions';
import { CardSkeleton } from './Skeleton';

const LoadingWrap = styled.div`
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: var(--bg);
`;

const DeniedCard = styled.div`
  max-width: 480px;
  margin: 48px auto;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  padding: 32px;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
  box-shadow: var(--shadow-sm);
`;

const DeniedIcon = styled.div`
  width: 52px;
  height: 52px;
  border-radius: 14px;
  background: var(--danger-soft);
  color: var(--danger);
  display: inline-flex;
  align-items: center;
  justify-content: center;
`;

const DeniedTitle = styled.h2`
  font-size: 20px;
  font-weight: 700;
`;

const DeniedText = styled.p`
  font-size: 14px;
  color: var(--muted);
  line-height: 1.55;
`;

const BackBtn = styled.button`
  margin-top: 6px;
  padding: 10px 18px;
  border-radius: var(--radius-sm);
  border: none;
  background: var(--primary);
  color: var(--on-primary);
  font-size: 13.5px;
  font-weight: 600;
  cursor: pointer;

  &:hover {
    background: var(--primary-hover);
  }
`;

export default function ProtectedRoute({ children, requiredPermission }) {
  const { isAuthenticated, loading, role } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  if (loading) {
    return (
      <LoadingWrap>
        <div style={{ width: '100%', maxWidth: '340px' }}>
          <CardSkeleton />
        </div>
      </LoadingWrap>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (requiredPermission && !can(role, requiredPermission)) {
    return (
      <DeniedCard role="alert">
        <DeniedIcon aria-hidden="true">
          <ShieldAlert size={24} />
        </DeniedIcon>
        <DeniedTitle>You don&apos;t have permission</DeniedTitle>
        <DeniedText>
          Your current role (<strong>{role}</strong>) does not have access to this page. Contact a
          workspace Administrator if you need elevated permissions.
        </DeniedText>
        <BackBtn type="button" onClick={() => navigate('/dashboard')}>
          Back to Dashboard
        </BackBtn>
      </DeniedCard>
    );
  }

  return children;
}
