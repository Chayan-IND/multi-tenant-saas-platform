import React from 'react';
import styled from 'styled-components';
import { Eye, Shield, Briefcase } from 'lucide-react';

const Badge = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 10px;
  border-radius: 7px;
  font-size: 12px;
  font-weight: 600;
  line-height: 1.2;
  white-space: nowrap;
  flex-shrink: 0;
  border: 1px solid
    ${({ $role }) =>
      $role === 'Admin'
        ? 'rgba(var(--primary-rgb), 0.25)'
        : $role === 'Manager'
        ? 'rgba(var(--accent-rgb), 0.28)'
        : 'var(--border)'};
  background-color: ${({ $role }) =>
    $role === 'Admin'
      ? 'var(--primary-soft)'
      : $role === 'Manager'
      ? 'var(--accent-soft)'
      : 'var(--surface-subtle)'};
  color: ${({ $role }) =>
    $role === 'Admin'
      ? 'var(--primary)'
      : $role === 'Manager'
      ? 'var(--info-text)'
      : 'var(--text-secondary)'};
`;

export default function RoleBadge({ role }) {
  const Icon = role === 'Admin' ? Shield : role === 'Manager' ? Briefcase : Eye;

  return (
    <Badge $role={role} title={`Role: ${role}`}>
      <Icon size={13} aria-hidden="true" />
      <span>{role || 'Viewer'}</span>
    </Badge>
  );
}
