import React, { useState } from 'react';
import styled from 'styled-components';

const LogoBox = styled.div`
  width: ${({ $size }) => `${$size}px`};
  height: ${({ $size }) => `${$size}px`};
  min-width: ${({ $size }) => `${$size}px`};
  border-radius: ${({ $size }) => ($size >= 48 ? '14px' : '10px')};
  background: linear-gradient(135deg, var(--primary-soft), var(--accent-soft));
  border: 1px solid rgba(var(--primary-rgb), 0.18);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: ${({ $size }) => `${Math.round($size * 0.54)}px`};
  line-height: 1;
  overflow: hidden;
  user-select: none;
  box-shadow: var(--shadow-xs);

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
`;

export default function TenantLogo({ logo, name = 'Workspace', size = 38 }) {
  const [imgError, setImgError] = useState(false);
  const isImageUrl = typeof logo === 'string' && /^(https?:\/\/|data:image\/|\/)/i.test(logo.trim());

  return (
    <LogoBox $size={size} aria-label={`${name} logo`}>
      {isImageUrl && !imgError ? (
        <img
          src={logo.trim()}
          alt={`${name} logo`}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
        />
      ) : (
        <span role="img" aria-hidden="true">
          {!imgError && logo ? logo : '🏢'}
        </span>
      )}
    </LogoBox>
  );
}
