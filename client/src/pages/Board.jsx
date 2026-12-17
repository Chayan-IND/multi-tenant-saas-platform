import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useOutletContext, useSearchParams } from 'react-router-dom';
import styled from 'styled-components';
import { Plus, RefreshCw, Search, SlidersHorizontal, X } from 'lucide-react';
import {
  createTask,
  deleteTask,
  getMembers,
  getTasks,
  updateTask,
} from '../api/client';
import { SkeletonBlock } from '../components/Skeleton';
import TaskCard from '../components/TaskCard';
import TaskModal from '../components/TaskModal';
import { useToast } from '../components/Toast';
import { PopBlock, PopContainer, PopItem } from '../components/ui/PopIn';
import { useAuth } from '../context/AuthContext';
import { PERMISSIONS, can } from '../utils/permissions';

const Page = styled.div`
  display: flex;
  flex-direction: column;
  gap: 20px;
  animation: fadeIn 200ms ease;
`;

const Toolbar = styled.div`
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 14px 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  box-shadow: var(--shadow-xs);
`;

const Filters = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  flex: 1;
`;

const SearchWrap = styled.div`
  position: relative;
  min-width: 210px;
  flex: 1;
  max-width: 300px;
`;

const SearchIcon = styled(Search)`
  position: absolute;
  left: 11px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--muted);
  pointer-events: none;
`;

const SearchInput = styled.input`
  width: 100%;
  padding: 8.5px 12px 8.5px 34px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
  background: var(--bg);
  color: var(--text);
  font-size: 13.5px;

  &:focus {
    outline: none;
    border-color: var(--primary);
    box-shadow: 0 0 0 3px var(--primary-ring);
  }
`;

const Select = styled.select`
  padding: 8.5px 12px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
  background: var(--bg);
  color: var(--text);
  font-size: 13.5px;
  cursor: pointer;

  &:focus {
    outline: none;
    border-color: var(--primary);
    box-shadow: 0 0 0 3px var(--primary-ring);
  }
`;

const ClearBtn = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 8px 11px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
  background: var(--surface-subtle);
  color: var(--text-secondary);
  font-size: 12.5px;
  font-weight: 500;
  cursor: pointer;

  &:hover {
    color: var(--text);
  }
`;

const AddTaskBtn = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 9.5px 16px;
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

const BoardGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 18px;
  align-items: start;

  @media (max-width: 1020px) {
    grid-template-columns: 1fr;
  }
`;

const Column = styled.section`
  background: ${({ $isDropTarget }) =>
    $isDropTarget ? 'var(--primary-soft)' : 'var(--surface-subtle)'};
  border: 1px solid
    ${({ $isDropTarget }) => ($isDropTarget ? 'var(--primary)' : 'var(--border)')};
  border-radius: var(--radius);
  padding: 14px;
  min-height: 440px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  transition: background-color 150ms ease, border-color 150ms ease;
`;

const ColumnAccent = styled.div`
  height: 3px;
  width: 100%;
  border-radius: 999px;
  background-color: ${({ $color }) => $color};
`;

const ColumnHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 2px 2px 4px;
`;

const ColumnTitleWrap = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

const ColumnTitle = styled.h2`
  font-size: 15px;
  font-weight: 700;
  color: var(--text);
`;

const CountBadge = styled.span`
  font-size: 12px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 6px;
  background: var(--surface);
  border: 1px solid var(--border);
  color: var(--text-secondary);
  font-variant-numeric: tabular-nums;
`;

const ColAddBtn = styled.button`
  width: 28px;
  height: 28px;
  border-radius: 7px;
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--text-secondary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: color 150ms ease, border-color 150ms ease;

  &:hover {
    color: var(--primary);
    border-color: var(--primary);
  }
`;

const CardList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
  flex: 1;
`;

const EmptyColumn = styled.div`
  flex: 1;
  min-height: 150px;
  border: 1.5px dashed var(--border-strong);
  border-radius: var(--radius-sm);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 20px;
  text-align: center;
  color: var(--muted);
  font-size: 13px;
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
  gap: 12px;
`;

const RetryBtn = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 12px;
  border-radius: var(--radius-sm);
  border: 1px solid currentColor;
  background: transparent;
  color: inherit;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
`;

const COLUMNS = [
  { id: 'todo', label: 'To Do', color: 'var(--primary)' },
  { id: 'in_progress', label: 'In Progress', color: 'var(--accent)' },
  { id: 'done', label: 'Done', color: 'var(--success)' },
];

export default function Board() {
  const { role } = useAuth();
  const toast = useToast();
  const outletContext = useOutletContext() || {};
  const [searchParams, setSearchParams] = useSearchParams();

  const canCreate = can(role, PERMISSIONS.TASKS_CREATE);
  const canEdit = can(role, PERMISSIONS.TASKS_EDIT);
  const canDelete = can(role, PERMISSIONS.TASKS_DELETE);

  const [tasks, setTasks] = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchText, setSearchText] = useState(
    () => searchParams.get('q') || outletContext.globalSearch || ''
  );
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [assigneeFilter, setAssigneeFilter] = useState('All');

  const [draggedTask, setDraggedTask] = useState(null);
  const [dropColumn, setDropColumn] = useState(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [activeTask, setActiveTask] = useState(null);
  const [defaultColumn, setDefaultColumn] = useState('todo');

  // Sync topbar global search into board search
  useEffect(() => {
    if (outletContext.globalSearch !== undefined && outletContext.globalSearch !== searchText) {
      setSearchText(outletContext.globalSearch);
    }
  }, [outletContext.globalSearch]);

  const loadBoardData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [taskList, memberList] = await Promise.all([getTasks(), getMembers()]);
      setTasks(taskList);
      setMembers(memberList);
    } catch (err) {
      setError(err?.message || 'Unable to load Kanban board.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBoardData();
  }, [loadBoardData]);

  const memberMap = useMemo(() => {
    const map = {};
    members.forEach((m) => {
      map[m.id] = m;
    });
    return map;
  }, [members]);

  const filteredTasks = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return tasks.filter((t) => {
      if (priorityFilter !== 'All' && t.priority !== priorityFilter) return false;
      if (assigneeFilter !== 'All' && t.assigneeId !== assigneeFilter) return false;
      if (q) {
        const matchesTitle = t.title.toLowerCase().includes(q);
        const matchesDesc = (t.description || '').toLowerCase().includes(q);
        const matchesTags = (t.tags || []).some((tag) => tag.toLowerCase().includes(q));
        if (!matchesTitle && !matchesDesc && !matchesTags) return false;
      }
      return true;
    });
  }, [tasks, searchText, priorityFilter, assigneeFilter]);

  const hasFilters =
    Boolean(searchText.trim()) || priorityFilter !== 'All' || assigneeFilter !== 'All';

  const clearAllFilters = () => {
    setSearchText('');
    outletContext.setGlobalSearch?.('');
    setPriorityFilter('All');
    setAssigneeFilter('All');
    if (searchParams.has('q')) {
      setSearchParams({});
    }
  };

  const handleOpenCreate = (columnId = 'todo') => {
    if (!canCreate) return;
    setActiveTask(null);
    setDefaultColumn(columnId);
    setModalOpen(true);
  };

  const handleOpenTask = (task) => {
    setActiveTask(task);
    setDefaultColumn(task.status);
    setModalOpen(true);
  };

  const handleSaveTask = async (payload) => {
    if (activeTask) {
      const updated = await updateTask(activeTask.id, payload);
      setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
      toast.success('Task updated');
    } else {
      const created = await createTask(payload);
      setTasks((prev) => [created, ...prev]);
      toast.success('Task created');
    }
    setModalOpen(false);
    setActiveTask(null);
  };

  const handleDeleteTask = async (id) => {
    await deleteTask(id);
    setTasks((prev) => prev.filter((t) => t.id !== id));
    toast.success('Task deleted');
    setModalOpen(false);
    setActiveTask(null);
  };

  // Native HTML5 Drag and Drop handlers
  const handleDragStart = (e, task) => {
    if (!canEdit) return;
    setDraggedTask(task);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', task.id);
  };

  const handleDragEnd = () => {
    setDraggedTask(null);
    setDropColumn(null);
  };

  const handleDragOver = (e, columnId) => {
    if (!canEdit || !draggedTask) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dropColumn !== columnId) {
      setDropColumn(columnId);
    }
  };

  const handleDrop = async (e, targetColumnId) => {
    e.preventDefault();
    setDropColumn(null);
    if (!canEdit) return;

    const droppedId = draggedTask?.id || e.dataTransfer.getData('text/plain');
    const sourceTask = tasks.find((t) => t.id === droppedId);
    setDraggedTask(null);

    if (!sourceTask || sourceTask.status === targetColumnId) return;

    const previousTasks = tasks;
    // Optimistic UI move
    setTasks((prev) =>
      prev.map((t) => (t.id === sourceTask.id ? { ...t, status: targetColumnId } : t))
    );

    try {
      await updateTask(sourceTask.id, { status: targetColumnId });
      const colLabel = COLUMNS.find((c) => c.id === targetColumnId)?.label || targetColumnId;
      toast.success(`Moved "${sourceTask.title}" to ${colLabel}`);
    } catch (err) {
      setTasks(previousTasks);
      toast.error(err?.message || 'Could not move task.');
    }
  };

  if (loading) {
    return (
      <Page>
        <SkeletonBlock height="60px" radius="12px" />
        <BoardGrid>
          <SkeletonBlock height="420px" radius="12px" />
          <SkeletonBlock height="420px" radius="12px" />
          <SkeletonBlock height="420px" radius="12px" />
        </BoardGrid>
      </Page>
    );
  }

  if (error) {
    return (
      <ErrorBox role="alert">
        <span>{error}</span>
        <RetryBtn type="button" onClick={loadBoardData}>
          <RefreshCw size={14} />
          <span>Retry</span>
        </RetryBtn>
      </ErrorBox>
    );
  }

  return (
    <Page>
      <PopBlock delay={0.02}>
        <Toolbar>
          <Filters>
            <SearchWrap>
              <SearchIcon size={15} aria-hidden="true" />
              <SearchInput
                type="search"
                value={searchText}
                onChange={(e) => {
                  setSearchText(e.target.value);
                  outletContext.setGlobalSearch?.(e.target.value);
                }}
                placeholder="Filter tasks by title or tag..."
                aria-label="Filter tasks"
              />
            </SearchWrap>

            <Select
              aria-label="Filter by priority"
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
            >
              <option value="All">All priorities</option>
              <option value="High">High priority</option>
              <option value="Medium">Medium priority</option>
              <option value="Low">Low priority</option>
            </Select>

            <Select
              aria-label="Filter by assignee"
              value={assigneeFilter}
              onChange={(e) => setAssigneeFilter(e.target.value)}
            >
              <option value="All">All assignees</option>
              {members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </Select>

            {hasFilters && (
              <ClearBtn type="button" onClick={clearAllFilters}>
                <X size={14} />
                <span>Clear</span>
              </ClearBtn>
            )}
          </Filters>

          {canCreate ? (
            <AddTaskBtn type="button" onClick={() => handleOpenCreate('todo')}>
              <Plus size={16} aria-hidden="true" />
              <span>Add Task</span>
            </AddTaskBtn>
          ) : (
            <span style={{ fontSize: '12.5px', color: 'var(--muted)', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <SlidersHorizontal size={14} />
              Read-only Viewer mode
            </span>
          )}
        </Toolbar>
      </PopBlock>

      <PopContainer delay={0.08} stagger={0.07}>
        <BoardGrid>
          {COLUMNS.map((col) => {
            const columnTasks = filteredTasks.filter((t) => t.status === col.id);
            const isDropTarget = dropColumn === col.id && draggedTask?.status !== col.id;

            return (
              <PopItem key={col.id}>
                <Column
                  $isDropTarget={isDropTarget}
                  onDragOver={(e) => handleDragOver(e, col.id)}
                  onDragLeave={() => dropColumn === col.id && setDropColumn(null)}
                  onDrop={(e) => handleDrop(e, col.id)}
                  aria-label={`${col.label} column`}
                >
                  <ColumnAccent $color={col.color} />
                  <ColumnHeader>
                    <ColumnTitleWrap>
                      <ColumnTitle>{col.label}</ColumnTitle>
                      <CountBadge>{columnTasks.length}</CountBadge>
                    </ColumnTitleWrap>
                    {canCreate && (
                      <ColAddBtn
                        type="button"
                        onClick={() => handleOpenCreate(col.id)}
                        aria-label={`Add task to ${col.label}`}
                        title={`Add task to ${col.label}`}
                      >
                        <Plus size={15} />
                      </ColAddBtn>
                    )}
                  </ColumnHeader>

                  <CardList>
                    {columnTasks.length === 0 ? (
                      <EmptyColumn>
                        <span>
                          {hasFilters
                            ? 'No matching tasks in this column.'
                            : `No tasks in ${col.label}.`}
                        </span>
                        {canCreate && !hasFilters && (
                          <ClearBtn type="button" onClick={() => handleOpenCreate(col.id)}>
                            <Plus size={13} />
                            <span>Add task</span>
                          </ClearBtn>
                        )}
                      </EmptyColumn>
                    ) : (
                      columnTasks.map((task) => (
                        <TaskCard
                          key={task.id}
                          task={task}
                          assignee={memberMap[task.assigneeId]}
                          canEdit={canEdit}
                          isDragging={draggedTask?.id === task.id}
                          onDragStart={handleDragStart}
                          onDragEnd={handleDragEnd}
                          onClick={handleOpenTask}
                        />
                      ))
                    )}
                  </CardList>
                </Column>
              </PopItem>
            );
          })}
        </BoardGrid>
      </PopContainer>

      <TaskModal
        open={modalOpen}
        task={activeTask}
        defaultStatus={defaultColumn}
        members={members}
        canEdit={canEdit}
        canDelete={canDelete}
        onSave={handleSaveTask}
        onDelete={handleDeleteTask}
        onClose={() => {
          setModalOpen(false);
          setActiveTask(null);
        }}
      />
    </Page>
  );
}
