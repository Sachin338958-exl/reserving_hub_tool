import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "./Sidebar.scss";
import { PrimeIcons } from "primereact/api";
import { Tooltip } from "primereact/tooltip";
import { Badge } from "primereact/badge";
import { menuItems } from "../../constants/sideMenuList";
import Pro_LOGO from "../../assets/images/logo/logo_icon.png";
import SideMenu from "../SideMenu/SideMenu";

export default function Sidebar({ collapsed, setCollapsed }) {
  const navigate = useNavigate();

  const [user] = useState(() => {
    const storedUser = localStorage.getItem("user");
    return storedUser ? JSON.parse(storedUser) : null;
  });

  return (
    <div className={`sidebar ${collapsed ? "collapsed" : ""}`}>
      {/* Brand Section */}
      <div className="brand-section">
        {!collapsed && (
          <div className="brand-logo">
            <img className="logoImg" src={Pro_LOGO} alt="Logo" />
          </div>
        )}
        {!collapsed && <div className="brand-name">Reserving Hub</div>}
        <button
          data-pr-tooltip="Toggle Sidebar"
          data-pr-position="right"
          className="collapse-btn"
          onClick={() => setCollapsed(!collapsed)}
        >
          <i
            data-pr-tooltip="Toggle Sidebar"
            className={`pi ${collapsed ? "pi-angle-double-right" : "pi-angle-double-left"}`}
          ></i>
        </button>
        <Tooltip target=".collapse-btn" mouseTrack mouseTrackLeft={10} />
      </div>

      {/* Menu Items */}
      <div className="menu-list">
        <SideMenu collapsed={collapsed} />
      </div>

      {/* Bottom Section */}
      <div className="sidebar-bottom">
        <div className="bottom-list">
          <div
            className="support-btn"
            data-pr-tooltip="Support"
            data-pr-position="right"
          >
            <span className="icon-Blist pi pi-comments"></span>
            {!collapsed && <span className="txt-Blist">Support</span>}
          </div>
          <Tooltip target=".support-btn" />
          <div
            className="docs-btn"
            data-pr-tooltip="Documentation"
            data-pr-position="right"
          >
            <span className="icon-Blist pi pi-bell"></span>
            {!collapsed && <span className="txt-Blist">Documentation</span>}
            {!collapsed && (
              <Badge
                value="12"
                severity="warning"
                className="notification-badge"
              ></Badge>
            )}
          </div>
          <Tooltip target=".docs-btn" />
        </div>
        <div className="user-card">
          {/* {!collapsed && <div id="name">{user ? user.name : "Guest"}</div>} */}
          <div
            className="avatar col-1"
            data-pr-tooltip={user ? user.name : "Guest"} // Tooltip text
            data-pr-position="right" // Tooltip position
          >
            {user ? user.name.charAt(0) : "G"}
          </div>
          <Tooltip target=".avatar" />
          {!collapsed && (
            <div className="user-info col">
              <div id="name">{user ? user.name : "Guest"}</div>
              <div id="email">{user ? user.email : "guest@example.com"}</div>
            </div>
          )}
          <div
            className="logout-btn"
            data-pr-tooltip="Logout"
            data-pr-position="right"
            onClick={() => {
              localStorage.removeItem("user");
              sessionStorage.removeItem("dashboardConfig");
              sessionStorage.clear();
              navigate("/login");
            }}
          >
            {!collapsed && <i className="pi pi-power-off"></i>}
            {/* {!collapsed && <span>Logout</span>} */}
          </div>
          <Tooltip target=".logout-btn" />
        </div>
      </div>
    </div>
  );
}
