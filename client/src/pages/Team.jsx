import React, { useCallback, useEffect, useRef, useState } from 'react';
import styled from 'styled-components';
import { RefreshCw, UserPlus, X } from 'lucide-react';
import { getMembers, inviteMember, updateMemberRole } from '../api/client';
import RoleBadge from '../components/RoleBadge';
import { TableRowSkeleton } from '../components/Skeleton';
import { useToast } from '../components/Toast';
import { PopBlock } from '../components/ui/PopIn';
import WordPullUp from '../components/ui/WordPullUp';
import { useAuth } from '../context/AuthContext';
import { useTenant } from '../context/TenantContext';
import { getAvatarColors, getInitials } from '../utils/formatDate';
import { PERMISSIONS, can } from '../utils/permissions';

const Page = styled.div`
  display: flex;
  flex-direction: column;
  gap: 20px;
  animation: fadeIn 200ms ease;
`;

const TopRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  flex-wrap: wrap;
`;

const Summary = styled.div`
  display: flex;
  flex-direction: column;
  gap: 3px;

  h2 {
    font-size: 20px;
    font-weight: 700;
  }

  p {
    font-size: 13.5px;
    color: var(--muted);
  }
`;

const InviteBtn = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  border-radius: var(--radius-sm);
  border: none;
  background: var(--primary);
  color: var(--on-primary);
  font-size: 13.5px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  transition: background-color 150ms ease, transform 150ms ease;

  &:hover {
    background: var(--primary-hover);
    transform: translateY(-1px);
  }
`;

const TableCard = styled.div`
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  box-shadow: var(--shadow-xs);
  overflow-x: auto;
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  min-width: 640px;
`;

const Th = styled.th`
  text-align: left;
  padding: 13px 18px;
  font-size: 12px;
  font-weight: 600;
  color: var(--muted);
  border-bottom: 1px solid var(--border);
  background: var(--bg);
`;

const Tr = styled.tr`
  border-bottom: 1px solid var(--border);
  transition: background-color 150ms ease;

  &:last-child {
    border-bottom: none;
  }

  &:hover {
    background: var(--surface-hover);
  }
`;

const Td = styled.td`
  padding: 14px 18px;
  font-size: 13.5px;
  color: var(--text);
  vertical-align: middle;
`;

const MemberCell = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`;

const Avatar = styled.div`
  width: 36px;
  height: 36px;
  min-width: 36px;
  border-radius: 50%;
  background-color: ${({ $bg }) => $bg};
  color: ${({ $color }) => $color};
  font-size: 12px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
`;

const MemberName = styled.div`
  font-weight: 600;
  color: var(--text);
`;

const MemberDept = styled.div`
  font-size: 12px;
  color: var(--muted);
`;

const StatusText = styled.span`
  display: inline-flex;
  align-items: center;
  padding: 3px 9px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 600;
  background: ${({ $active }) => ($active ? 'var(--success-soft)' : 'var(--warning-soft)')};
  color: ${({ $active }) => ($active ? 'var(--success-text)' : 'var(--warning-text)')};
`;

const RoleSelect = styled.select`
  padding: 6px 10px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
  background: var(--bg);
  color: var(--text);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;

  &:focus {
    outline: none;
    border-color: var(--primary);
    box-shadow: 0 0 0 3px var(--primary-ring);
  }

  &:disabled {
    opacity: 0.6;
    cursor: wait;
  }
`;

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
`;

const Modal = styled.div`
  width: 100%;
  max-width: 440px;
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

const ModalHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 14px;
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

  &:focus {
    outline: none;
    border-color: var(--primary);
    box-shadow: 0 0 0 3px var(--primary-ring);
  }
`;

const ModalActions = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 6px;
`;

const CancelBtn = styled.button`
  padding: 9px 15px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--text);
  font-weight: 500;
  cursor: pointer;
`;

const ErrorBox = styled.div`
  padding: 16px 18px;
  border-radius: var(--radius);
  background: var(--danger-soft);
  color: var(--danger-text);
  border: 1px solid rgba(220, 38, 38, 0.25);
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

export default function Team() {
  const { role, user } = useAuth();
  const { tenant } = useTenant();
  const toast = useToast();

  const canManage = can(role, PERMISSIONS.MEMBERS_MANAGE);

  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  const [inviteOpen, setInviteOpen] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('Manager');
  const [formError, setFormError] = useState('');
  const [inviting, setInviting] = useState(false);

  const nameRef = useRef(null);

  const loadMembers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const list = await getMembers();
      setMembers(list);
    } catch (err) {
      setError(err?.message || 'Unable to load workspace members.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMembers();
  }, [loadMembers]);

  useEffect(() => {
    if (!inviteOpen) return undefined;
    window.setTimeout(() => nameRef.current?.focus(), 20);
    const onKey = (e) => {
      if (e.key === 'Escape') setInviteOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [inviteOpen]);

  const handleRoleChange = async (memberId, nextRole) => {
    setUpdatingId(memberId);
    try {
      const updated = await updateMemberRole(memberId, nextRole);
      setMembers((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));
      toast.success(`Updated ${updated.name}'s role to ${nextRole}`);
    } catch (err) {
      toast.error(err?.message || 'Failed to update role.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleInviteSubmit = async (e) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanEmail = email.trim();
    if (!cleanName || !cleanEmail) {
      setFormError('Please provide both full name and email.');
      return;
    }

    setFormError('');
    setInviting(true);
    try {
      const created = await inviteMember({
        name: cleanName,
        email: cleanEmail,
        role: inviteRole,
      });
      setMembers((prev) => [...prev, created]);
      toast.success(`Invited ${created.name} as ${created.role}`);
      setName('');
      setEmail('');
      setInviteRole('Manager');
      setInviteOpen(false);
    } catch (err) {
      setFormError(err?.message || 'Unable to invite member.');
    } finally {
      setInviting(false);
    }
  };

  if (loading) {
    return (
      <Page>
        <TableRowSkeleton rows={4} />
      </Page>
    );
  }

  if (error) {
    return (
      <ErrorBox role="alert">
        <span>{error}</span>
        <CancelBtn type="button" onClick={loadMembers}>
          <RefreshCw size={14} style={{ marginRight: '6px' }} />
          Retry
        </CancelBtn>
      </ErrorBox>
    );
  }

  return (
    <Page>
      <PopBlock delay={0.02}>
        <TopRow>
          <Summary>
            <WordPullUp as="h2" words={`${tenant?.name || 'Workspace'} Team`} stagger={0.055} />
            <p className="tabular-nums">
              {members.length} {members.length === 1 ? 'member' : 'members'} in this isolated workspace
            </p>
          </Summary>

          {canManage && (
            <InviteBtn
              type="button"
              onClick={() => {
                setFormError('');
                setInviteOpen(true);
              }}
            >
              <UserPlus size={16} aria-hidden="true" />
              <span>Invite Member</span>
            </InviteBtn>
          )}
        </TopRow>
      </PopBlock>

      <PopBlock delay={0.1}>
        <TableCard>
        <Table>
          <thead>
            <tr>
              <Th>Member</Th>
              <Th>Email</Th>
              <Th>Role</Th>
              <Th>Status</Th>
              <Th>Joined</Th>
            </tr>
          </thead>
          <tbody>
            {members.map((member) => {
              const colors = getAvatarColors(member.name);
              const isSelf = member.id === user?.id;
              return (
                <Tr key={member.id}>
                  <Td>
                    <MemberCell>
                      <Avatar $bg={colors.bg} $color={colors.text} aria-hidden="true">
                        {getInitials(member.name)}
                      </Avatar>
                      <div>
                        <MemberName>
                          {member.name} {isSelf ? '(You)' : ''}
                        </MemberName>
                        <MemberDept>{member.department || 'Workspace Team'}</MemberDept>
                      </div>
                    </MemberCell>
                  </Td>
                  <Td style={{ color: 'var(--text-secondary)' }}>{member.email}</Td>
                  <Td>
                    {canManage ? (
                      <RoleSelect
                        aria-label={`Change role for ${member.name}`}
                        value={member.role}
                        disabled={updatingId === member.id}
                        onChange={(e) => handleRoleChange(member.id, e.target.value)}
                      >
                        <option value="Admin">Admin</option>
                        <option value="Manager">Manager</option>
                        <option value="Viewer">Viewer</option>
                      </RoleSelect>
                    ) : (
                      <RoleBadge role={member.role} />
                    )}
                  </Td>
                  <Td>
                    <StatusText $active={member.status === 'Active'}>{member.status}</StatusText>
                  </Td>
                  <Td className="tabular-nums" style={{ color: 'var(--muted)' }}>
                    {member.joinedAt}
                  </Td>
                </Tr>
              );
            })}
          </tbody>
        </Table>
      </TableCard>
      </PopBlock>

      {inviteOpen && canManage && (
        <Backdrop onClick={() => !inviting && setInviteOpen(false)}>
          <Modal
            role="dialog"
            aria-modal="true"
            aria-labelledby="invite-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <ModalHeader>
              <h3 id="invite-modal-title" style={{ fontSize: '18px', fontWeight: 700 }}>
                Invite Team Member
              </h3>
              <CancelBtn
                type="button"
                onClick={() => setInviteOpen(false)}
                style={{ padding: '5px 8px', border: 'none' }}
                aria-label="Close modal"
              >
                <X size={17} />
              </CancelBtn>
            </ModalHeader>

            <Form onSubmit={handleInviteSubmit} noValidate>
              <Field>
                <Label htmlFor="invite-name">Full Name</Label>
                <Input
                  id="invite-name"
                  ref={nameRef}
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Jordan Lee"
                  disabled={inviting}
                  required
                />
              </Field>

              <Field>
                <Label htmlFor="invite-email">Work Email</Label>
                <Input
                  id="invite-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="jordan@company.com"
                  disabled={inviting}
                  required
                />
              </Field>

              <Field>
                <Label htmlFor="invite-role">Workspace Role</Label>
                <RoleSelect
                  id="invite-role"
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value)}
                  disabled={inviting}
                  style={{ padding: '10px 12px', fontSize: '14px' }}
                >
                  <option value="Admin">Admin (Full access & branding)</option>
                  <option value="Manager">Manager (Manage tasks)</option>
                  <option value="Viewer">Viewer (Read-only)</option>
                </RoleSelect>
              </Field>

              {formError && (
                <p role="alert" style={{ fontSize: '13px', color: 'var(--danger-text)', fontWeight: 500 }}>
                  {formError}
                </p>
              )}

              <ModalActions>
                <CancelBtn type="button" onClick={() => setInviteOpen(false)} disabled={inviting}>
                  Cancel
                </CancelBtn>
                <InviteBtn type="submit" disabled={inviting}>
                  {inviting ? 'Sending...' : 'Send Invite'}
                </InviteBtn>
              </ModalActions>
            </Form>
          </Modal>
        </Backdrop>
      )}
    </Page>
  );
}
