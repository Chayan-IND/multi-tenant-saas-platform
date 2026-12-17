import React from 'react';
import styled from 'styled-components';

const Card = styled.div`
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  box-shadow: var(--shadow-xs);
  transition: transform 180ms cubic-bezier(0.16, 1, 0.3, 1),
    box-shadow 180ms cubic-bezier(0.16, 1, 0.3, 1),
    border-color 180ms ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: var(--shadow-sm);
    border-color: var(--border-strong);
  }
`;

const TopRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
`;

const Label = styled.span`
  font-size: 13px;
  font-weight: 500;
  color: var(--muted);
`;

const IconTile = styled.div`
  width: 38px;
  height: 38px;
  border-radius: 10px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background-color: ${({ $tone }) =>
    $tone === 'success'
      ? 'var(--success-soft)'
      : $tone === 'warning'
      ? 'var(--warning-soft)'
      : $tone === 'danger'
      ? 'var(--danger-soft)'
      : $tone === 'accent'
      ? 'var(--accent-soft)'
      : 'var(--primary-soft)'};
  color: ${({ $tone }) =>
    $tone === 'success'
      ? 'var(--success-text)'
      : $tone === 'warning'
      ? 'var(--warning-text)'
      : $tone === 'danger'
      ? 'var(--danger-text)'
      : $tone === 'accent'
      ? 'var(--accent)'
      : 'var(--primary)'};
`;

const ValueRow = styled.div`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;
`;

const Value = styled.div`
  font-family: 'Plus Jakarta Sans', 'Inter', sans-serif;
  font-size: 30px;
  font-weight: 700;
  line-height: 1.1;
  color: var(--text);
  font-variant-numeric: tabular-nums;
`;

const Subtitle = styled.span`
  font-size: 12.5px;
  color: var(--muted);
`;

export default function StatCard({ label, value, subtitle, icon: Icon, tone = 'primary' }) {
  return (
    <Card>
      <TopRow>
        <Label>{label}</Label>
        {Icon && (
          <IconTile $tone={tone} aria-hidden="true">
            <Icon size={18} />
          </IconTile>
        )}
      </TopRow>
      <ValueRow>
        <Value className="tabular-nums">{value}</Value>
        {subtitle && <Subtitle>{subtitle}</Subtitle>}
      </ValueRow>
    </Card>
  );
}
