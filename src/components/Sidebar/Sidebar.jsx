import React from 'react';
import './Sidebar.css';
import { useNavigate, useLocation } from 'react-router-dom';
import ActionButton from '../ActionButton/ActionButton';

export default function Sidebar({ collapsed, setCollapsed }){
  const navigate = useNavigate();
  const location = useLocation();
  const currentPath = location.pathname;

  const menuItems = [
    { label: 'Data Checks Module', route: '/data-checks' },
    { label: 'LDF Selection Module', route: '/ldf-selection' },
    { label: 'Assumption Bulk Upload', route: '/assumption-upload' },
    { label: 'Valuation Module', route: '/valuation' },
    { label: 'Bulk Allocation Trigger', route: '/bulk-allocation' },
    { label: 'Allocation Process', route: '/allocation-process' },
    { label: 'Custom Allocation', route: '/custom-allocation' },
    { label: 'Discounting Process', route: '/discounting' },
  ];

  const handleNav = (route) => {
    navigate(route);
    if (setCollapsed) setCollapsed(true);
  };

  return (
    <>
      <button
        className={`sidebar-toggle ${collapsed ? 'is-collapsed' : ''}`}
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        aria-expanded={!collapsed}
        onClick={() => setCollapsed(prev => !prev)}
      >
        <svg className="arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
          <path d="M15 6L9 12L15 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
        <div className="brand"><div className="title">Reserving Hub</div></div>
        <nav className="menu" aria-label="Main">
          {menuItems.map((item) => (
            <ActionButton
              key={item.route}
              label={item.label}
              onClick={() => handleNav(item.route)}
              className={`menu-item ${currentPath === item.route ? 'active' : ''}`}
            />
          ))}
        </nav>

        <div className="sidebar-bottom">
          <ActionButton label="Support" className="support-btn" />
          <ActionButton label="Documentation" className="docs-btn" />
          <div className="notif"><span className="badge">9</span> Notifications</div>
        </div>

        <div className="user-card"><div id="name">Daniel Moss</div><div id="email">dmoss@company.com</div></div>
      </aside>
    </>
  );
}