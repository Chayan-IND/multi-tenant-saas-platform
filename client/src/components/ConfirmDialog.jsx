import React, { useEffect, useRef } from 'react';
import styled from 'styled-components';
import { AlertTriangle, X } from 'lucide-react';

const Backdrop = styled.div`
  position: fixed;
  inset: 0;
  z-index: 950;
  background: rgba(15, 23, 42, 0.48);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  animation: fadeIn 150ms ease;
`;

const Dialog = styled.div`
  width: 100%;
  max-width: 420px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-lg);
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  animation: slideUp 180ms cubic-bezier(0.16, 1, 0.3, 1);
`;

const Header = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
`;

const TitleRow = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`;

const AlertIcon = styled.div`
  width: 38px;
  height: 38px;
  min-width: 38px;
  border-radius: 10px;
  background: ${({ $danger }) => ($danger ? 'var(--danger-soft)' : 'var(--primary-soft)')};
  color: ${({ $danger }) => ($danger ? 'var(--danger)' : 'var(--primary)')};
  display: inline-flex;
  align-items: center;
  justify-content: center;
`;

const Title = styled.h3`
  font-size: 17px;
  font-weight: 700;
  color: var(--text);
`;

const Message = styled.p`
  font-size: 14px;
  color: var(--text-secondary);
  line-height: 1.55;
`;

const Actions = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 4px;
`;

const CancelButton = styled.button`
  padding: 9px 16px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--text);
  font-weight: 500;
  font-size: 13.5px;
  cursor: pointer;
  transition: background-color 150ms ease, border-color 150ms ease;

  &:hover {
    background: var(--surface-subtle);
    border-color: var(--border-strong);
  }
`;

const ConfirmButton = styled.button`
  padding: 9px 16px;
  border-radius: var(--radius-sm);
  border: none;
  background: ${({ $danger }) => ($danger ? 'var(--danger)' : 'var(--primary)')};
  color: ${({ $danger }) => ($danger ? '#FFFFFF' : 'var(--on-primary)')};
  font-weight: 600;
  font-size: 13.5px;
  cursor: pointer;
  transition: opacity 150ms ease, transform 150ms ease;

  &:hover:not(:disabled) {
    opacity: 0.92;
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const IconClose = styled.button`
  border: none;
  background: transparent;
  color: var(--muted);
  cursor: pointer;
  padding: 4px;
  border-radius: 6px;
  display: inline-flex;

  &:hover {
    background: var(--surface-subtle);
    color: var(--text);
  }
`;

export default function ConfirmDialog({
  open,
  title = 'Confirm action',
  message = 'Are you sure you want to continue?',
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  danger = true,
  loading = false,
  onConfirm,
  onCancel,
}) {
  const cancelRef = useRef(null);
  const dialogRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    cancelRef.current?.focus();

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onCancel?.();
      }
      // Simple focus trap inside dialog
      if (e.key === 'Tab' && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll(
          'button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled)'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <Backdrop onClick={() => !loading && onCancel?.()}>
      <Dialog
        ref={dialogRef}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
        onClick={(e) => e.stopPropagation()}
      >
        <Header>
          <TitleRow>
            <AlertIcon $danger={danger} aria-hidden="true">
              <AlertTriangle size={18} />
            </AlertIcon>
            <Title id="confirm-dialog-title">{title}</Title>
          </TitleRow>
          <IconClose type="button" onClick={onCancel} aria-label="Close dialog" disabled={loading}>
            <X size={18} />
          </IconClose>
        </Header>

        <Message>{message}</Message>

        <Actions>
          <CancelButton ref={cancelRef} type="button" onClick={onCancel} disabled={loading}>
            {cancelLabel}
          </CancelButton>
          <ConfirmButton type="button" $danger={danger} onClick={onConfirm} disabled={loading}>
            {loading ? 'Processing...' : confirmLabel}
          </ConfirmButton>
        </Actions>
      </Dialog>
    </Backdrop>
  );
}
