// src/pages/Dashboard/Dashboard.jsx
import React, { useState } from "react";
import { useAuth } from "../../context/AuthContext";
// import Sidebar from '../../layout/Sidebar/Sidebar';
import Sidebar from "../../layout/Sidebar/Sidebar";
import "./Dashboard.scss";
import { Outlet } from "react-router-dom";
import Header from "../../layout/Header/Header";

const Dashboard = () => {
  const { user, logout } = useAuth();
  // Drives responsive sidebar width and is shared with header + nested pages.
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  return (
    <div className="dashboard">
      <div className="dashboard-layout">
        <div
          className={`sidebar-container ${sidebarCollapsed ? "collapsed" : ""}`}
        >
          <Sidebar
            collapsed={sidebarCollapsed}
            setCollapsed={setSidebarCollapsed}
          />
        </div>

        <div className="main-content">
          <Header collapsed={sidebarCollapsed} setCollapsed={setSidebarCollapsed} />

          <div className="page-content">
            {/* Nested dashboard routes render here and can read sidebar state via outlet context. */}
            <Outlet context={{ sidebarCollapsed }} />
          </div>
        </div>
      </div>

      {/* <Sidebar collapsed={sidebarCollapsed} setCollapsed={setSidebarCollapsed} />
      <div className="dashboard-content">
        <h1>Welcome, {user.name}</h1>
        <p>Email: {user.email}</p>
        <p>Role: {user.role}</p>
        <button onClick={logout}>Logout</button>
      </div> */}
    </div>
  );
};

export default Dashboard;
