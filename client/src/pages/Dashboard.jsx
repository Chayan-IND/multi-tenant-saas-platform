import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  ListTodo,
  RefreshCw,
} from 'lucide-react';
import { getDashboardStats } from '../api/client';
import RoleBadge from '../components/RoleBadge';
import { CardSkeleton, SkeletonBlock } from '../components/Skeleton';
import StatCard from '../components/StatCard';
import { PopBlock, PopContainer, PopItem } from '../components/ui/PopIn';
import WordPullUp from '../components/ui/WordPullUp';
import { useAuth } from '../context/AuthContext';
import { useTenant } from '../context/TenantContext';
import {
  formatDueDate,
  formatRelativeTime,
  getAvatarColors,
  getInitials,
  isOverdue,
} from '../utils/formatDate';

const Stack = styled.div`
  display: flex;
  flex-direction: column;
  gap: 24px;
  animation: fadeIn 200ms ease;
`;

const WelcomeBanner = styled.section`
  background: linear-gradient(135deg, var(--primary-soft) 0%, var(--accent-soft) 100%);
  border: 1px solid rgba(var(--primary-rgb), 0.16);
  border-radius: var(--radius-lg);
  padding: 24px 26px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  flex-wrap: wrap;
`;

const WelcomeLeft = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

const WelcomeMeta = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;

  h2 {
    font-size: 22px;
    font-weight: 700;
    color: var(--text);
  }
`;

const WelcomeDesc = styled.p`
  font-size: 14px;
  color: var(--text-secondary);
`;

const BannerActions = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
`;

const PrimaryCta = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 18px;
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

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;

  @media (max-width: 1080px) {
    grid-template-columns: repeat(2, 1fr);
  }

  @media (max-width: 540px) {
    grid-template-columns: 1fr;
  }
`;

const MainGrid = styled.div`
  display: grid;
  grid-template-columns: 1.05fr 0.95fr;
  gap: 20px;

  @media (max-width: 960px) {
    grid-template-columns: 1fr;
  }
`;

const Panel = styled.section`
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 22px;
  display: flex;
  flex-direction: column;
  gap: 18px;
  box-shadow: var(--shadow-xs);
`;

const PanelHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
`;

const PanelTitle = styled.h3`
  font-size: 16px;
  font-weight: 700;
  color: var(--text);
`;

const PanelSub = styled.span`
  font-size: 12.5px;
  color: var(--muted);
  font-variant-numeric: tabular-nums;
`;

const DonutLayout = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-around;
  gap: 24px;
  flex-wrap: wrap;
  padding: 6px 0;
`;

const DonutSvgWrap = styled.div`
  position: relative;
  width: 184px;
  height: 184px;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const DonutCenter = styled.div`
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  pointer-events: none;
  text-align: center;
`;

const DonutCount = styled.div`
  font-family: 'Plus Jakarta Sans', 'Inter', sans-serif;
  font-size: 28px;
  font-weight: 700;
  color: var(--text);
  font-variant-numeric: tabular-nums;
`;

const DonutLabel = styled.div`
  font-size: 12px;
  font-weight: 500;
  color: var(--muted);
`;

const LegendList = styled.div`
  flex: 1;
  min-width: 190px;
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const LegendItem = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 9px 12px;
  border-radius: var(--radius-sm);
  background: ${({ $active }) => ($active ? 'var(--surface-subtle)' : 'var(--bg)')};
  border: 1px solid ${({ $active }) => ($active ? 'var(--border-strong)' : 'var(--border)')};
  transition: background-color 150ms ease, border-color 150ms ease;
`;

const LegendLeft = styled.div`
  display: flex;
  align-items: center;
  gap: 9px;
  font-size: 13.5px;
  font-weight: 500;
  color: var(--text);
`;

const Swatch = styled.span`
  width: 10px;
  height: 10px;
  border-radius: 3px;
  background-color: ${({ $color }) => $color};
`;

const LegendValue = styled.span`
  font-size: 13.5px;
  font-weight: 600;
  color: var(--text);
  font-variant-numeric: tabular-nums;
`;

const PriorityList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 14px;
`;

const PriorityItem = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

const PriorityRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 13px;
  font-weight: 600;
  color: var(--text-secondary);
`;

const BarTrack = styled.div`
  width: 100%;
  height: 9px;
  border-radius: 999px;
  background: var(--surface-subtle);
  overflow: hidden;
`;

const BarFill = styled.div`
  height: 100%;
  width: ${({ $pct }) => `${$pct}%`};
  background-color: ${({ $color }) => $color};
  border-radius: 999px;
  transition: width 350ms cubic-bezier(0.16, 1, 0.3, 1);
`;

const ActivityList = styled.div`
  display: flex;
  flex-direction: column;
`;

const ActivityRow = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 0;
  border-bottom: 1px solid var(--border);

  &:first-child {
    padding-top: 2px;
  }

  &:last-child {
    border-bottom: none;
    padding-bottom: 2px;
  }
`;

const ActivityLeft = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 11px;
  min-width: 0;
`;

const Avatar = styled.div`
  width: 32px;
  height: 32px;
  min-width: 32px;
  border-radius: 50%;
  background-color: ${({ $bg }) => $bg};
  color: ${({ $color }) => $color};
  font-size: 11px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
`;

const ActivityText = styled.p`
  font-size: 13.5px;
  color: var(--text-secondary);
  line-height: 1.45;

  strong {
    color: var(--text);
    font-weight: 600;
  }
`;

const TimeStamp = styled.span`
  font-size: 12px;
  color: var(--muted);
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
`;

const UpcomingList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const UpcomingRow = styled.button`
  width: 100%;
  text-align: left;
  padding: 10px 12px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
  background: var(--bg);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  cursor: pointer;
  transition: border-color 150ms ease, background-color 150ms ease;

  &:hover {
    border-color: var(--primary);
    background: var(--surface-subtle);
  }
`;

const UpcomingTitle = styled.span`
  font-size: 13.5px;
  font-weight: 500;
  color: var(--text);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const UpcomingDate = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  font-weight: 600;
  color: ${({ $overdue }) => ($overdue ? 'var(--danger-text)' : 'var(--muted)')};
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
`;

const ErrorBanner = styled.div`
  padding: 18px 20px;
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

export default function Dashboard() {
  const { user, role } = useAuth();
  const { tenant } = useTenant();
  const navigate = useNavigate();

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [hoveredSegment, setHoveredSegment] = useState(null);

  const loadStats = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getDashboardStats();
      setStats(data);
    } catch (err) {
      setError(err?.message || 'Unable to load dashboard metrics.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  if (loading) {
    return (
      <Stack>
        <SkeletonBlock height="106px" radius="16px" />
        <StatsGrid>
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </StatsGrid>
        <MainGrid>
          <SkeletonBlock height="280px" radius="12px" />
          <SkeletonBlock height="280px" radius="12px" />
        </MainGrid>
      </Stack>
    );
  }

  if (error) {
    return (
      <ErrorBanner role="alert">
        <span>{error}</span>
        <RetryBtn type="button" onClick={loadStats}>
          <RefreshCw size={14} />
          <span>Retry</span>
        </RetryBtn>
      </ErrorBanner>
    );
  }

  const counts = stats?.counts || { open: 0, inProgress: 0, completed: 0, overdue: 0, total: 0 };
  const priorities = stats?.priorityCounts || { High: 0, Medium: 0, Low: 0 };
  const totalTasks = counts.total || 0;

  // SVG Donut chart geometry (r = 68, circumference = 2 * pi * 68)
  const radius = 68;
  const circumference = 2 * Math.PI * radius;
  const segments = [
    { key: 'todo', label: 'To Do', value: counts.open, color: 'var(--primary)' },
    { key: 'in_progress', label: 'In Progress', value: counts.inProgress, color: 'var(--accent)' },
    { key: 'done', label: 'Completed', value: counts.completed, color: 'var(--success)' },
  ];

  let cumulativeOffset = 0;
  const renderedSegments = segments.map((seg) => {
    const fraction = totalTasks > 0 ? seg.value / totalTasks : 0;
    const dashLength = fraction * circumference;
    const dashOffset = -cumulativeOffset;
    cumulativeOffset += dashLength;
    return { ...seg, dashLength, dashOffset, pct: Math.round(fraction * 100) };
  });

  const activeCenter = hoveredSegment
    ? renderedSegments.find((s) => s.key === hoveredSegment)
    : null;

  return (
    <Stack>
      <PopBlock delay={0.02}>
        <WelcomeBanner>
          <WelcomeLeft>
            <WelcomeMeta>
              <WordPullUp
                as="h2"
                words={`Welcome back, ${user?.name || 'Teammate'}`}
                delay={0.05}
                stagger={0.055}
              />
              <RoleBadge role={role} />
            </WelcomeMeta>
            <WelcomeDesc>
              Here is your live operational overview for <strong>{tenant?.name}</strong> ({counts.total}{' '}
              total tasks across {stats?.membersCount || 0} members).
            </WelcomeDesc>
          </WelcomeLeft>

          <BannerActions>
            <PrimaryCta type="button" onClick={() => navigate('/board')}>
              <span>Open Task Board</span>
              <ArrowRight size={16} aria-hidden="true" />
            </PrimaryCta>
          </BannerActions>
        </WelcomeBanner>
      </PopBlock>

      <PopContainer delay={0.1} stagger={0.06}>
        <StatsGrid>
          <PopItem>
            <StatCard
              label="Open Tasks"
              value={counts.open}
              subtitle="In To Do column"
              icon={ListTodo}
              tone="primary"
            />
          </PopItem>
          <PopItem>
            <StatCard
              label="In Progress"
              value={counts.inProgress}
              subtitle="Actively worked on"
              icon={Clock}
              tone="accent"
            />
          </PopItem>
          <PopItem>
            <StatCard
              label="Completed"
              value={counts.completed}
              subtitle={totalTasks ? `${Math.round((counts.completed / totalTasks) * 100)}% completion` : '0%'}
              icon={CheckCircle2}
              tone="success"
            />
          </PopItem>
          <PopItem>
            <StatCard
              label="Overdue"
              value={counts.overdue}
              subtitle={counts.overdue > 0 ? 'Needs attention' : 'All on track'}
              icon={AlertTriangle}
              tone="danger"
            />
          </PopItem>
        </StatsGrid>
      </PopContainer>

      <PopContainer delay={0.2} stagger={0.08}>
        <MainGrid>
          <PopItem>
            <Panel>
              <PanelHeader>
                <PanelTitle>Task Status Breakdown</PanelTitle>
                <PanelSub>{totalTasks} tasks total</PanelSub>
              </PanelHeader>

              <DonutLayout>
                <DonutSvgWrap>
                  <svg width="184" height="184" viewBox="0 0 184 184" role="img" aria-label="Task status distribution chart">
                    <circle
                      cx="92"
                      cy="92"
                      r={radius}
                      fill="none"
                      stroke="var(--surface-subtle)"
                      strokeWidth="22"
                    />
                    {totalTasks > 0 &&
                      renderedSegments.map((seg) => (
                        <circle
                          key={seg.key}
                          cx="92"
                          cy="92"
                          r={radius}
                          fill="none"
                          stroke={seg.color}
                          strokeWidth={hoveredSegment === seg.key ? '25' : '22'}
                          strokeDasharray={`${seg.dashLength} ${circumference}`}
                          strokeDashoffset={seg.dashOffset}
                          transform="rotate(-90 92 92)"
                          style={{
                            cursor: 'pointer',
                            transition: 'stroke-width 160ms ease, stroke-dasharray 300ms ease',
                          }}
                          onMouseEnter={() => setHoveredSegment(seg.key)}
                          onMouseLeave={() => setHoveredSegment(null)}
                        />
                      ))}
                  </svg>
                  <DonutCenter>
                    <DonutCount>{activeCenter ? activeCenter.value : totalTasks}</DonutCount>
                    <DonutLabel>{activeCenter ? activeCenter.label : 'Total Tasks'}</DonutLabel>
                  </DonutCenter>
                </DonutSvgWrap>

                <LegendList>
                  {renderedSegments.map((seg) => (
                    <LegendItem
                      key={seg.key}
                      $active={hoveredSegment === seg.key}
                      onMouseEnter={() => setHoveredSegment(seg.key)}
                      onMouseLeave={() => setHoveredSegment(null)}
                    >
                      <LegendLeft>
                        <Swatch $color={seg.color} />
                        <span>{seg.label}</span>
                      </LegendLeft>
                      <LegendValue>
                        {seg.value} ({seg.pct}%)
                      </LegendValue>
                    </LegendItem>
                  ))}
                </LegendList>
              </DonutLayout>
            </Panel>
          </PopItem>

          <PopItem>
            <Panel>
              <PanelHeader>
                <PanelTitle>Tasks by Priority</PanelTitle>
                <PanelSub>Across active board</PanelSub>
              </PanelHeader>

              <PriorityList>
                {[
                  { label: 'High Priority', count: priorities.High, color: 'var(--danger)' },
                  { label: 'Medium Priority', count: priorities.Medium, color: 'var(--warning)' },
                  { label: 'Low Priority', count: priorities.Low, color: 'var(--info)' },
                ].map((item) => {
                  const pct = totalTasks > 0 ? Math.round((item.count / totalTasks) * 100) : 0;
                  return (
                    <PriorityItem key={item.label}>
                      <PriorityRow>
                        <span>{item.label}</span>
                        <span className="tabular-nums">
                          {item.count} ({pct}%)
                        </span>
                      </PriorityRow>
                      <BarTrack>
                        <BarFill $pct={pct} $color={item.color} />
                      </BarTrack>
                    </PriorityItem>
                  );
                })}
              </PriorityList>

              <PanelHeader style={{ marginTop: '6px' }}>
                <PanelTitle>Upcoming Deadlines</PanelTitle>
                <PanelSub>Open items</PanelSub>
              </PanelHeader>

              <UpcomingList>
                {(stats?.upcomingTasks || []).length === 0 ? (
                  <PanelSub>No pending tasks with deadlines.</PanelSub>
                ) : (
                  stats.upcomingTasks.map((task) => {
                    const overdue = isOverdue(task.dueDate, task.status);
                    return (
                      <UpcomingRow key={task.id} type="button" onClick={() => navigate('/board')}>
                        <UpcomingTitle>{task.title}</UpcomingTitle>
                        <UpcomingDate $overdue={overdue}>
                          <Calendar size={12} aria-hidden="true" />
                          <span>{formatDueDate(task.dueDate)}</span>
                        </UpcomingDate>
                      </UpcomingRow>
                    );
                  })
                )}
              </UpcomingList>
            </Panel>
          </PopItem>
        </MainGrid>
      </PopContainer>

      <PopBlock delay={0.3}>
        <Panel>
          <PanelHeader>
            <PanelTitle>Recent Activity</PanelTitle>
            <PanelSub>Latest updates in {tenant?.name}</PanelSub>
          </PanelHeader>

          <ActivityList>
            {(stats?.activity || []).length === 0 ? (
              <PanelSub>No recent workspace activity yet.</PanelSub>
            ) : (
              stats.activity.slice(0, 6).map((item) => {
                const colors = getAvatarColors(item.actor);
                return (
                  <ActivityRow key={item.id}>
                    <ActivityLeft>
                      <Avatar $bg={colors.bg} $color={colors.text} aria-hidden="true">
                        {getInitials(item.actor)}
                      </Avatar>
                      <ActivityText>
                        <strong>{item.actor}</strong> {item.action} <strong>{item.target}</strong>
                      </ActivityText>
                    </ActivityLeft>
                    <TimeStamp>{formatRelativeTime(item.timestamp)}</TimeStamp>
                  </ActivityRow>
                );
              })
            )}
          </ActivityList>
        </Panel>
      </PopBlock>
    </Stack>
  );
}
