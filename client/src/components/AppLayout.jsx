import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import styled from 'styled-components';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

const Shell = styled.div`
  display: flex;
  min-height: 100vh;
  background: var(--bg);
`;

const MainColumn = styled.div`
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
`;

const Content = styled.main`
  flex: 1;
  padding: 26px 28px 40px;
  max-width: 1400px;
  width: 100%;
  margin: 0 auto;

  @media (max-width: 640px) {
    padding: 18px 16px 32px;
  }
`;

export default function AppLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');

  return (
    <Shell>
      <Sidebar
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((c) => !c)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />
      <MainColumn>
        <Topbar
          onOpenMobile={() => setMobileOpen(true)}
          searchQuery={globalSearch}
          onSearchChange={setGlobalSearch}
        />
        <Content>
          <Outlet context={{ globalSearch, setGlobalSearch }} />
        </Content>
      </MainColumn>
    </Shell>
  );
}
