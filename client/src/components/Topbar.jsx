import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import {
  ArrowLeftRight,
  ChevronDown,
  LogOut,
  Menu,
  Search,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTenant } from '../context/TenantContext';
import { getAvatarColors, getInitials } from '../utils/formatDate';
import { getTenantSwitchUrl } from '../utils/getTenant';
import RoleBadge from './RoleBadge';
import WordPullUp from './ui/WordPullUp';

const Header = styled.header`
  height: 64px;
  padding: 0 24px;
  background: var(--surface);
  border-bottom: 1px solid var(--border);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  position: sticky;
  top: 0;
  z-index: 30;

  @media (max-width: 640px) {
    padding: 0 16px;
    gap: 10px;
  }
`;

const LeftCluster = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
`;

const MobileMenuBtn = styled.button`
  display: none;
  border: 1px solid var(--border);
  background: var(--bg);
  color: var(--text);
  width: 38px;
  height: 38px;
  border-radius: var(--radius-sm);
  align-items: center;
  justify-content: center;
  cursor: pointer;

  @media (max-width: 960px) {
    display: inline-flex;
  }
`;

const PageTitleWrap = styled.div`
  min-width: 0;

  h1 {
    font-size: 18px;
    font-weight: 700;
    color: var(--text);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
`;

const RightCluster = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  flex-shrink: 0;
`;

const SearchForm = styled.form`
  position: relative;
  width: 240px;

  @media (max-width: 780px) {
    display: none;
  }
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
  padding: 8px 12px 8px 34px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
  background: var(--bg);
  color: var(--text);
  font-size: 13.5px;
  transition: border-color 150ms ease, box-shadow 150ms ease;

  &::placeholder {
    color: var(--muted);
  }

  &:focus {
    outline: none;
    border-color: var(--primary);
    box-shadow: 0 0 0 3px var(--primary-ring);
  }
`;

const RoleWrap = styled.div`
  @media (max-width: 520px) {
    display: none;
  }
`;

const MenuContainer = styled.div`
  position: relative;
`;

const ProfileBtn = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 4px 8px 4px 4px;
  border-radius: 999px;
  border: 1px solid var(--border);
  background: var(--bg);
  color: var(--text);
  cursor: pointer;
  transition: border-color 150ms ease, background-color 150ms ease;

  &:hover {
    background: var(--surface-subtle);
    border-color: var(--border-strong);
  }
`;

const Avatar = styled.div`
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background-color: ${({ $bg }) => $bg};
  color: ${({ $color }) => $color};
  font-size: 11.5px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
`;

const UserFirstName = styled.span`
  font-size: 13px;
  font-weight: 600;
  color: var(--text);
  white-space: nowrap;

  @media (max-width: 640px) {
    display: none;
  }
`;

const Dropdown = styled.div`
  position: absolute;
  right: 0;
  top: calc(100% + 8px);
  width: 244px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  box-shadow: var(--shadow-md);
  padding: 8px;
  z-index: 60;
  animation: slideUp 150ms cubic-bezier(0.16, 1, 0.3, 1);
`;

const DropdownHeader = styled.div`
  padding: 8px 10px 10px;
  border-bottom: 1px solid var(--border);
  margin-bottom: 6px;
`;

const DropdownName = styled.div`
  font-size: 13.5px;
  font-weight: 600;
  color: var(--text);
`;

const DropdownEmail = styled.div`
  font-size: 12px;
  color: var(--muted);
  word-break: break-all;
  margin-top: 2px;
`;

const DropdownItem = styled.button`
  width: 100%;
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 9px 10px;
  border-radius: var(--radius-sm);
  border: none;
  background: transparent;
  color: ${({ $danger }) => ($danger ? 'var(--danger-text)' : 'var(--text-secondary)')};
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  text-align: left;
  transition: background-color 150ms ease, color 150ms ease;

  &:hover {
    background: ${({ $danger }) => ($danger ? 'var(--danger-soft)' : 'var(--surface-subtle)')};
    color: ${({ $danger }) => ($danger ? 'var(--danger-text)' : 'var(--text)')};
  }
`;

const ROUTE_TITLES = {
  '/dashboard': 'Dashboard',
  '/board': 'Task Board',
  '/team': 'Team Directory',
  '/settings': 'Workspace Settings',
};

export default function Topbar({ onOpenMobile, searchQuery, onSearchChange }) {
  const { user, role, logout } = useAuth();
  const { tenantSlug } = useTenant();
  const location = useLocation();
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  const pageTitle = ROUTE_TITLES[location.pathname] || 'Workspace';
  const avatarColors = getAvatarColors(user?.name || 'User');
  const otherTenant = tenantSlug === 'acme' ? 'globex' : 'acme';

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (location.pathname !== '/board') {
      navigate(`/board${searchQuery ? `?q=${encodeURIComponent(searchQuery)}` : ''}`);
    }
  };

  const handleSwitchWorkspace = () => {
    setMenuOpen(false);
    window.location.href = getTenantSwitchUrl(otherTenant, '/login');
  };

  const handleLogout = () => {
    setMenuOpen(false);
    logout();
    navigate('/login');
  };

  return (
    <Header>
      <LeftCluster>
        <MobileMenuBtn type="button" onClick={onOpenMobile} aria-label="Open navigation menu">
          <Menu size={18} />
        </MobileMenuBtn>
        <PageTitleWrap>
          <WordPullUp key={location.pathname} as="h1" words={pageTitle} stagger={0.05} />
        </PageTitleWrap>
      </LeftCluster>

      <RightCluster>
        <SearchForm onSubmit={handleSearchSubmit} role="search">
          <SearchIcon size={15} aria-hidden="true" />
          <SearchInput
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search tasks..."
            aria-label="Search workspace tasks"
          />
        </SearchForm>

        <RoleWrap>
          <RoleBadge role={role} />
        </RoleWrap>

        <MenuContainer ref={menuRef}>
          <ProfileBtn
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            aria-label="Account menu"
          >
            <Avatar $bg={avatarColors.bg} $color={avatarColors.text}>
              {getInitials(user?.name)}
            </Avatar>
            <UserFirstName>{user?.name?.split(' ')[0] || 'Account'}</UserFirstName>
            <ChevronDown size={14} style={{ color: 'var(--muted)' }} />
          </ProfileBtn>

          {menuOpen && (
            <Dropdown role="menu">
              <DropdownHeader>
                <DropdownName>{user?.name}</DropdownName>
                <DropdownEmail>{user?.email}</DropdownEmail>
              </DropdownHeader>
              <DropdownItem type="button" role="menuitem" onClick={handleSwitchWorkspace}>
                <ArrowLeftRight size={15} />
                <span>Switch to {otherTenant === 'globex' ? 'Globex Inc' : 'Acme Corp'}</span>
              </DropdownItem>
              <DropdownItem type="button" role="menuitem" $danger onClick={handleLogout}>
                <LogOut size={15} />
                <span>Sign out</span>
              </DropdownItem>
            </Dropdown>
          )}
        </MenuContainer>
      </RightCluster>
    </Header>
  );
}
