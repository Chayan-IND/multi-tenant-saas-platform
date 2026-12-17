import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import styled from 'styled-components';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

const ToastStack = styled.div`
  position: fixed;
  right: 20px;
  bottom: 20px;
  z-index: 1000;
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-width: 380px;
  width: calc(100vw - 40px);
  pointer-events: none;
`;

const ToastItem = styled.div`
  pointer-events: auto;
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 12px 14px;
  background: var(--surface);
  color: var(--text);
  border: 1px solid
    ${({ $type }) =>
      $type === 'error'
        ? 'var(--danger)'
        : $type === 'success'
        ? 'var(--success)'
        : 'var(--border-strong)'};
  border-radius: var(--radius);
  box-shadow: var(--shadow-md);
  animation: slideUp 180ms cubic-bezier(0.16, 1, 0.3, 1);
`;

const IconWrap = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin-top: 1px;
  color: ${({ $type }) =>
    $type === 'error'
      ? 'var(--danger)'
      : $type === 'success'
      ? 'var(--success)'
      : 'var(--primary)'};
`;

const Message = styled.div`
  flex: 1;
  font-size: 13.5px;
  font-weight: 500;
  line-height: 1.4;
  color: var(--text);
`;

const CloseBtn = styled.button`
  background: transparent;
  border: none;
  color: var(--muted);
  cursor: pointer;
  padding: 2px;
  border-radius: 6px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: color 150ms ease, background-color 150ms ease;

  &:hover {
    color: var(--text);
    background: var(--surface-subtle);
  }
`;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message, type = 'info', duration = 3600) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
      if (duration > 0) {
        window.setTimeout(() => removeToast(id), duration);
      }
      return id;
    },
    [removeToast]
  );

  const value = useMemo(
    () => ({
      showToast,
      success: (msg) => showToast(msg, 'success'),
      error: (msg) => showToast(msg, 'error', 4800),
      info: (msg) => showToast(msg, 'info'),
    }),
    [showToast]
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <ToastStack role="region" aria-live="polite" aria-label="Notifications">
        {toasts.map((t) => (
          <ToastItem key={t.id} $type={t.type} role="status">
            <IconWrap $type={t.type} aria-hidden="true">
              {t.type === 'success' ? (
                <CheckCircle2 size={18} />
              ) : t.type === 'error' ? (
                <AlertCircle size={18} />
              ) : (
                <Info size={18} />
              )}
            </IconWrap>
            <Message>{t.message}</Message>
            <CloseBtn type="button" onClick={() => removeToast(t.id)} aria-label="Dismiss notification">
              <X size={15} />
            </CloseBtn>
          </ToastItem>
        ))}
      </ToastStack>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used inside ToastProvider');
  }
  return ctx;
}
