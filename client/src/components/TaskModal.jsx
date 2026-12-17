import React, { useEffect, useRef, useState } from 'react';
import styled from 'styled-components';
import { Trash2, X } from 'lucide-react';
import ConfirmDialog from './ConfirmDialog';

const Backdrop = styled.div`
  position: fixed;
  inset: 0;
  z-index: 900;
  background: rgba(15, 23, 42, 0.5);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  animation: fadeIn 150ms ease;
`;

const Modal = styled.div`
  width: 100%;
  max-width: 540px;
  max-height: calc(100vh - 32px);
  overflow-y: auto;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-lg);
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 18px;
  animation: slideUp 180ms cubic-bezier(0.16, 1, 0.3, 1);
`;

const Header = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
`;

const Title = styled.h2`
  font-size: 19px;
  font-weight: 700;
  color: var(--text);
`;

const CloseBtn = styled.button`
  border: none;
  background: transparent;
  color: var(--muted);
  cursor: pointer;
  padding: 6px;
  border-radius: 8px;
  display: inline-flex;
  transition: background-color 150ms ease, color 150ms ease;

  &:hover {
    background: var(--surface-subtle);
    color: var(--text);
  }
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 15px;
`;

const Field = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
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
  transition: border-color 150ms ease, box-shadow 150ms ease;

  &:focus {
    outline: none;
    border-color: var(--primary);
    box-shadow: 0 0 0 3px var(--primary-ring);
  }

  &:disabled {
    opacity: 0.72;
    cursor: default;
  }
`;

const Textarea = styled.textarea`
  width: 100%;
  min-height: 88px;
  resize: vertical;
  padding: 10px 12px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
  background: var(--bg);
  color: var(--text);
  font-size: 14px;
  line-height: 1.5;
  transition: border-color 150ms ease, box-shadow 150ms ease;

  &:focus {
    outline: none;
    border-color: var(--primary);
    box-shadow: 0 0 0 3px var(--primary-ring);
  }

  &:disabled {
    opacity: 0.72;
    cursor: default;
  }
`;

const Select = styled.select`
  width: 100%;
  padding: 10px 12px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
  background: var(--bg);
  color: var(--text);
  font-size: 14px;
  cursor: pointer;

  &:focus {
    outline: none;
    border-color: var(--primary);
    box-shadow: 0 0 0 3px var(--primary-ring);
  }

  &:disabled {
    opacity: 0.72;
    cursor: default;
  }
`;

const Grid2 = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;

  @media (max-width: 520px) {
    grid-template-columns: 1fr;
  }
`;

const ErrorText = styled.p`
  font-size: 12.5px;
  font-weight: 500;
  color: var(--danger-text);
`;

const ReadOnlyNotice = styled.div`
  padding: 10px 12px;
  border-radius: var(--radius-sm);
  background: var(--surface-subtle);
  border: 1px solid var(--border);
  font-size: 13px;
  color: var(--muted);
`;

const Footer = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 6px;
  padding-top: 14px;
  border-top: 1px solid var(--border);
`;

const RightActions = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  margin-left: auto;
`;

const SecondaryBtn = styled.button`
  padding: 9px 16px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--text);
  font-weight: 500;
  font-size: 13.5px;
  cursor: pointer;
  transition: background-color 150ms ease;

  &:hover:not(:disabled) {
    background: var(--surface-subtle);
  }
`;

const PrimaryBtn = styled.button`
  padding: 9px 18px;
  border-radius: var(--radius-sm);
  border: none;
  background: var(--primary);
  color: var(--on-primary);
  font-weight: 600;
  font-size: 13.5px;
  cursor: pointer;
  transition: background-color 150ms ease, opacity 150ms ease;

  &:hover:not(:disabled) {
    background: var(--primary-hover);
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const DeleteBtn = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 9px 13px;
  border-radius: var(--radius-sm);
  border: 1px solid rgba(220, 38, 38, 0.25);
  background: var(--danger-soft);
  color: var(--danger-text);
  font-weight: 600;
  font-size: 13px;
  cursor: pointer;
  transition: opacity 150ms ease;

  &:hover:not(:disabled) {
    opacity: 0.88;
  }
`;

export default function TaskModal({
  open,
  task,
  defaultStatus = 'todo',
  members = [],
  canEdit = false,
  canDelete = false,
  onSave,
  onDelete,
  onClose,
}) {
  const isEditing = Boolean(task);
  const readOnly = isEditing && !canEdit;

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('todo');
  const [priority, setPriority] = useState('Medium');
  const [assigneeId, setAssigneeId] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const modalRef = useRef(null);
  const titleInputRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    setError('');
    setConfirmOpen(false);
    if (task) {
      setTitle(task.title || '');
      setDescription(task.description || '');
      setStatus(task.status || 'todo');
      setPriority(task.priority || 'Medium');
      setAssigneeId(task.assigneeId || members[0]?.id || '');
      setDueDate(task.dueDate || '');
      setTagsInput((task.tags || []).join(', '));
    } else {
      setTitle('');
      setDescription('');
      setStatus(defaultStatus || 'todo');
      setPriority('Medium');
      setAssigneeId(members[0]?.id || '');
      setDueDate('');
      setTagsInput('');
    }
    window.setTimeout(() => {
      titleInputRef.current?.focus();
    }, 20);
  }, [open, task, defaultStatus, members]);

  useEffect(() => {
    if (!open) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape' && !confirmOpen) {
        onClose?.();
      }
      if (e.key === 'Tab' && modalRef.current && !confirmOpen) {
        const focusables = modalRef.current.querySelectorAll(
          'button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled)'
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
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, confirmOpen, onClose]);

  if (!open) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (readOnly) {
      onClose?.();
      return;
    }

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setError('Please enter a task title.');
      titleInputRef.current?.focus();
      return;
    }

    if (trimmedTitle.length < 3) {
      setError('Task title must be at least 3 characters.');
      return;
    }

    const parsedTags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean)
      .slice(0, 4);

    setError('');
    setSaving(true);
    try {
      await onSave({
        title: trimmedTitle,
        description: description.trim(),
        status,
        priority,
        assigneeId,
        dueDate,
        tags: parsedTags,
      });
    } catch (err) {
      setError(err?.message || 'Unable to save task.');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!task) return;
    setSaving(true);
    try {
      await onDelete?.(task.id);
      setConfirmOpen(false);
    } catch (err) {
      setError(err?.message || 'Failed to delete task.');
      setConfirmOpen(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Backdrop onClick={() => !saving && onClose?.()}>
        <Modal
          ref={modalRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="task-modal-title"
          onClick={(e) => e.stopPropagation()}
        >
          <Header>
            <Title id="task-modal-title">
              {readOnly ? 'Task Details' : isEditing ? 'Edit Task' : 'Create New Task'}
            </Title>
            <CloseBtn type="button" onClick={onClose} aria-label="Close modal" disabled={saving}>
              <X size={18} />
            </CloseBtn>
          </Header>

          {readOnly && (
            <ReadOnlyNotice>
              You have Viewer access in this workspace. Task editing and deletion are disabled.
            </ReadOnlyNotice>
          )}

          <Form onSubmit={handleSubmit} noValidate>
            <Field>
              <Label htmlFor="task-title">Task Title</Label>
              <Input
                id="task-title"
                ref={titleInputRef}
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Ship SSO audit logging"
                disabled={readOnly || saving}
                maxLength={120}
                required
              />
            </Field>

            <Field>
              <Label htmlFor="task-desc">Description</Label>
              <Textarea
                id="task-desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Add implementation notes, acceptance criteria, or context..."
                disabled={readOnly || saving}
                maxLength={600}
              />
            </Field>

            <Grid2>
              <Field>
                <Label htmlFor="task-priority">Priority</Label>
                <Select
                  id="task-priority"
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  disabled={readOnly || saving}
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </Select>
              </Field>

              <Field>
                <Label htmlFor="task-status">Column Status</Label>
                <Select
                  id="task-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  disabled={readOnly || saving}
                >
                  <option value="todo">To Do</option>
                  <option value="in_progress">In Progress</option>
                  <option value="done">Done</option>
                </Select>
              </Field>
            </Grid2>

            <Grid2>
              <Field>
                <Label htmlFor="task-assignee">Assignee</Label>
                <Select
                  id="task-assignee"
                  value={assigneeId}
                  onChange={(e) => setAssigneeId(e.target.value)}
                  disabled={readOnly || saving}
                >
                  {members.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} ({m.role})
                    </option>
                  ))}
                </Select>
              </Field>

              <Field>
                <Label htmlFor="task-due">Due Date</Label>
                <Input
                  id="task-due"
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  disabled={readOnly || saving}
                />
              </Field>
            </Grid2>

            <Field>
              <Label htmlFor="task-tags">Tags (comma separated)</Label>
              <Input
                id="task-tags"
                type="text"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="Frontend, Security, API"
                disabled={readOnly || saving}
              />
            </Field>

            {error && <ErrorText role="alert">{error}</ErrorText>}

            <Footer>
              {isEditing && canDelete && (
                <DeleteBtn
                  type="button"
                  onClick={() => setConfirmOpen(true)}
                  disabled={saving}
                >
                  <Trash2 size={15} aria-hidden="true" />
                  <span>Delete</span>
                </DeleteBtn>
              )}
              <RightActions>
                <SecondaryBtn type="button" onClick={onClose} disabled={saving}>
                  {readOnly ? 'Close' : 'Cancel'}
                </SecondaryBtn>
                {!readOnly && (
                  <PrimaryBtn type="submit" disabled={saving}>
                    {saving ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Task'}
                  </PrimaryBtn>
                )}
              </RightActions>
            </Footer>
          </Form>
        </Modal>
      </Backdrop>

      <ConfirmDialog
        open={confirmOpen}
        title="Delete task"
        message={`Are you sure you want to permanently delete "${task?.title}"? This action cannot be undone.`}
        confirmLabel="Delete task"
        danger
        loading={saving}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </>
  );
}
