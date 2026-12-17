import React from 'react';
import styled from 'styled-components';

const SkeletonBox = styled.div`
  width: ${({ $w }) => $w || '100%'};
  height: ${({ $h }) => $h || '16px'};
  border-radius: ${({ $r }) => $r || '8px'};
  background: linear-gradient(
    90deg,
    var(--surface-subtle) 0%,
    var(--border) 50%,
    var(--surface-subtle) 100%
  );
  background-size: 800px 100%;
  animation: shimmer 1.4s infinite linear;
`;

const SkeletonCard = styled.div`
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 18px;
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

export function SkeletonBlock({ width, height, radius }) {
  return <SkeletonBox $w={width} $h={height} $r={radius} aria-hidden="true" />;
}

export function CardSkeleton() {
  return (
    <SkeletonCard aria-hidden="true">
      <SkeletonBox $w="42%" $h="13px" />
      <SkeletonBox $w="55%" $h="28px" />
      <SkeletonBox $w="70%" $h="12px" />
    </SkeletonCard>
  );
}

export function TableRowSkeleton({ rows = 4 }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }} aria-hidden="true">
      {Array.from({ length: rows }).map((_, i) => (
        <SkeletonCard key={i} style={{ flexDirection: 'row', alignItems: 'center', padding: '14px 18px' }}>
          <SkeletonBox $w="36px" $h="36px" $r="50%" />
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <SkeletonBox $w="35%" $h="14px" />
            <SkeletonBox $w="24%" $h="12px" />
          </div>
          <SkeletonBox $w="78px" $h="24px" $r="6px" />
        </SkeletonCard>
      ))}
    </div>
  );
}

export default SkeletonBlock;
