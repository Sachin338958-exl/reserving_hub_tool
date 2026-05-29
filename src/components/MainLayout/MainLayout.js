/**
 * MainLayout Component
 * Main container layout for module pages
 */

import React from 'react';
import './MainLayout.css';

const MainLayout = ({ 
  header = null, 
  sidebar = null, 
  children,
  className = ''
}) => {
  return (
    <div className={`main-layout ${className}`.trim()}>
      {header && <div className="main-layout-header">{header}</div>}
      
      {sidebar && <aside className="main-layout-sidebar">{sidebar}</aside>}
      
      <main className="main-layout-content">
        {children}
      </main>
    </div>
  );
};

export default MainLayout;
