import React from 'react';
import styled from 'styled-components';
import { Calendar, AlertCircle } from 'lucide-react';
import { formatDueDate, getAvatarColors, getInitials, isOverdue } from '../utils/formatDate';

const Card = styled.article`
  background: var(--surface);
  border: 1px solid ${({ $isDragging }) => ($isDragging ? 'var(--primary)' : 'var(--border)')};
  border-radius: var(--radius);
  padding: 15px 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  cursor: ${({ $draggable }) => ($draggable ? 'grab' : 'pointer')};
  box-shadow: ${({ $isDragging }) => ($isDragging ? 'var(--shadow-md)' : 'var(--shadow-xs)')};
  opacity: ${({ $isDragging }) => ($isDragging ? 0.58 : 1)};
  transition: transform 160ms cubic-bezier(0.16, 1, 0.3, 1),
    box-shadow 160ms ease,
    border-color 160ms ease,
    opacity 150ms ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: var(--shadow-sm);
    border-color: rgba(var(--primary-rgb), 0.38);
  }

  &:active {
    cursor: ${({ $draggable }) => ($draggable ? 'grabbing' : 'pointer')};
  }
`;

const TopMeta = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
`;

const PriorityBadge = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 9px;
  border-radius: 6px;
  font-size: 11.5px;
  font-weight: 600;
  white-space: nowrap;
  background-color: ${({ $priority }) =>
    $priority === 'High'
      ? 'var(--danger-soft)'
      : $priority === 'Medium'
      ? 'var(--warning-soft)'
      : 'var(--info-soft)'};
  color: ${({ $priority }) =>
    $priority === 'High'
      ? 'var(--danger-text)'
      : $priority === 'Medium'
      ? 'var(--warning-text)'
      : 'var(--info-text)'};
`;

const DueDate = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  font-weight: ${({ $overdue }) => ($overdue ? 600 : 500)};
  color: ${({ $overdue }) => ($overdue ? 'var(--danger-text)' : 'var(--muted)')};
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
`;

const Title = styled.h4`
  font-size: 14.5px;
  font-weight: 600;
  line-height: 1.4;
  color: var(--text);
  word-break: break-word;
`;

const Description = styled.p`
  font-size: 12.5px;
  line-height: 1.45;
  color: var(--muted);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
`;

const Footer = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding-top: 8px;
  border-top: 1px solid var(--border);
`;

const TagsRow = styled.div`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  min-width: 0;
`;

const TagText = styled.span`
  font-size: 11.5px;
  font-weight: 500;
  color: var(--primary);
  background: var(--primary-soft);
  padding: 2px 7px;
  border-radius: 5px;
  white-space: nowrap;
`;

const AssigneeWrap = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
`;

const Avatar = styled.div`
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background-color: ${({ $bg }) => $bg};
  color: ${({ $color }) => $color};
  font-size: 10.5px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  letter-spacing: 0.02em;
`;

const AssigneeName = styled.span`
  font-size: 12px;
  color: var(--text-secondary);
  max-width: 90px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

export default function TaskCard({
  task,
  assignee,
  canEdit,
  isDragging,
  onDragStart,
  onDragEnd,
  onClick,
}) {
  const overdue = isOverdue(task.dueDate, task.status);
  const memberName = assignee?.name || 'Unassigned';
  const avatarColors = getAvatarColors(memberName);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onClick?.(task);
    }
  };

  return (
    <Card
      draggable={canEdit}
      $draggable={canEdit}
      $isDragging={isDragging}
      onDragStart={(e) => canEdit && onDragStart?.(e, task)}
      onDragEnd={() => onDragEnd?.()}
      onClick={() => onClick?.(task)}
      onKeyDown={handleKeyDown}
      tabIndex={0}
      role="button"
      aria-label={`Task: ${task.title}, Priority: ${task.priority}`}
    >
      <TopMeta>
        <PriorityBadge $priority={task.priority}>{task.priority}</PriorityBadge>
        {task.dueDate && (
          <DueDate $overdue={overdue} title={overdue ? 'Overdue' : `Due ${task.dueDate}`}>
            {overdue ? <AlertCircle size={13} aria-hidden="true" /> : <Calendar size={13} aria-hidden="true" />}
            <span>
              {overdue ? 'Overdue · ' : ''}
              {formatDueDate(task.dueDate)}
            </span>
          </DueDate>
        )}
      </TopMeta>

      <Title>{task.title}</Title>

      {task.description && <Description>{task.description}</Description>}

      <Footer>
        <TagsRow>
          {(task.tags || []).slice(0, 3).map((tag) => (
            <TagText key={tag}>{tag}</TagText>
          ))}
        </TagsRow>
        <AssigneeWrap title={memberName}>
          <Avatar $bg={avatarColors.bg} $color={avatarColors.text} aria-hidden="true">
            {getInitials(memberName)}
          </Avatar>
          <AssigneeName>{memberName.split(' ')[0]}</AssigneeName>
        </AssigneeWrap>
      </Footer>
    </Card>
  );
}
