import React from 'react';
import { NavLink } from 'react-router-dom';
import styled from 'styled-components';
import {
  ChevronLeft,
  ChevronRight,
  Kanban,
  LayoutDashboard,
  Settings,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTenant } from '../context/TenantContext';
import { PERMISSIONS, can } from '../utils/permissions';
import TenantLogo from './TenantLogo';

const MobileBackdrop = styled.div`
  display: none;

  @media (max-width: 960px) {
    display: ${({ $open }) => ($open ? 'block' : 'none')};
    position: fixed;
    inset: 0;
    z-index: 45;
    background: rgba(15, 23, 42, 0.45);
    backdrop-filter: blur(2px);
  }
`;

const Aside = styled.aside`
  width: ${({ $collapsed }) => ($collapsed ? '76px' : '252px')};
  flex-shrink: 0;
  background: var(--surface);
  border-right: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  height: 100vh;
  position: sticky;
  top: 0;
  z-index: 50;
  transition: width 200ms cubic-bezier(0.16, 1, 0.3, 1),
    transform 220ms cubic-bezier(0.16, 1, 0.3, 1);

  @media (max-width: 960px) {
    position: fixed;
    left: 0;
    top: 0;
    bottom: 0;
    width: 260px;
    transform: translateX(${({ $mobileOpen }) => ($mobileOpen ? '0' : '-105%')});
    box-shadow: var(--shadow-lg);
  }
`;

const BrandArea = styled.div`
  height: 64px;
  padding: ${({ $collapsed }) => ($collapsed ? '0 18px' : '0 18px')};
  border-bottom: 1px solid var(--border);
  display: flex;
  align-items: center;
  justify-content: ${({ $collapsed }) => ($collapsed ? 'center' : 'space-between')};
  gap: 10px;
`;

const BrandLink = styled(NavLink)`
  display: flex;
  align-items: center;
  gap: 11px;
  min-width: 0;
  flex: 1;
`;

const BrandText = styled.div`
  display: ${({ $collapsed }) => ($collapsed ? 'none' : 'flex')};
  flex-direction: column;
  min-width: 0;
`;

const BrandName = styled.span`
  font-family: 'Plus Jakarta Sans', 'Inter', sans-serif;
  font-size: 15.5px;
  font-weight: 700;
  color: var(--text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

const BrandSubdomain = styled.span`
  font-size: 11.5px;
  color: var(--muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

const MobileCloseBtn = styled.button`
  display: none;
  border: none;
  background: transparent;
  color: var(--muted);
  cursor: pointer;
  padding: 6px;
  border-radius: 8px;

  @media (max-width: 960px) {
    display: inline-flex;
  }

  &:hover {
    background: var(--surface-subtle);
    color: var(--text);
  }
`;

const NavList = styled.nav`
  flex: 1;
  padding: 16px 12px;
  display: flex;
  flex-direction: column;
  gap: 5px;
  overflow-y: auto;
`;

const NavItem = styled(NavLink)`
  display: flex;
  align-items: center;
  justify-content: ${({ $collapsed }) => ($collapsed ? 'center' : 'flex-start')};
  gap: 12px;
  padding: ${({ $collapsed }) => ($collapsed ? '11px' : '10px 13px')};
  border-radius: var(--radius-sm);
  font-size: 14px;
  font-weight: 500;
  color: var(--text-secondary);
  white-space: nowrap;
  transition: background-color 150ms ease, color 150ms ease;

  &:hover {
    background: var(--surface-subtle);
    color: var(--text);
  }

  &.active {
    background: var(--primary-soft);
    color: var(--primary);
    font-weight: 600;
  }
`;

const NavLabel = styled.span`
  display: ${({ $collapsed }) => ($collapsed ? 'none' : 'inline')};
`;

const SidebarFooter = styled.div`
  padding: 12px;
  border-top: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const CollapseBtn = styled.button`
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: ${({ $collapsed }) => ($collapsed ? 'center' : 'space-between')};
  gap: 8px;
  padding: 9px 12px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
  background: var(--bg);
  color: var(--text-secondary);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 150ms ease, color 150ms ease;

  &:hover {
    background: var(--surface-subtle);
    color: var(--text);
  }

  @media (max-width: 960px) {
    display: none;
  }
`;

export default function Sidebar({ collapsed, onToggleCollapse, mobileOpen, onCloseMobile }) {
  const { tenant, tenantSlug } = useTenant();
  const { role } = useAuth();

  const navItems = [
    {
      to: '/dashboard',
      label: 'Dashboard',
      icon: LayoutDashboard,
      visible: true,
    },
    {
      to: '/board',
      label: 'Task Board',
      icon: Kanban,
      visible: can(role, PERMISSIONS.TASKS_VIEW),
    },
    {
      to: '/team',
      label: 'Team',
      icon: Users,
      visible: can(role, PERMISSIONS.MEMBERS_VIEW),
    },
    {
      to: '/settings',
      label: 'Settings',
      icon: Settings,
      visible: can(role, PERMISSIONS.BRANDING_EDIT),
    },
  ].filter((item) => item.visible);

  return (
    <>
      <MobileBackdrop $open={mobileOpen} onClick={onCloseMobile} />
      <Aside $collapsed={collapsed} $mobileOpen={mobileOpen} aria-label="Workspace navigation">
        <BrandArea $collapsed={collapsed}>
          <BrandLink to="/dashboard" onClick={onCloseMobile}>
            <TenantLogo logo={tenant?.logo} name={tenant?.name} size={36} />
            <BrandText $collapsed={collapsed}>
              <BrandName>{tenant?.name || 'Workspace'}</BrandName>
              <BrandSubdomain>{tenantSlug}.tenantos</BrandSubdomain>
            </BrandText>
          </BrandLink>
          <MobileCloseBtn type="button" onClick={onCloseMobile} aria-label="Close navigation menu">
            <X size={18} />
          </MobileCloseBtn>
        </BrandArea>

        <NavList>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavItem
                key={item.to}
                to={item.to}
                $collapsed={collapsed}
                onClick={onCloseMobile}
                title={collapsed ? item.label : undefined}
              >
                <Icon size={18} aria-hidden="true" />
                <NavLabel $collapsed={collapsed}>{item.label}</NavLabel>
              </NavItem>
            );
          })}
        </NavList>

        <SidebarFooter>
          <CollapseBtn
            type="button"
            $collapsed={collapsed}
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {!collapsed && <span>Collapse sidebar</span>}
            {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </CollapseBtn>
        </SidebarFooter>
      </Aside>
    </>
  );
}
