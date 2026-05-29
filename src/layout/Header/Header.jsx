import { useLocation, useNavigate } from "react-router-dom";
import { Menu } from "primereact/menu";
import { Button } from "primereact/button";
import { useRef } from "react";

import "./Header.scss";

// import { HeaderProps } from './Header.d';
export default function Header({ collapsed, setCollapsed }) {
  const location = useLocation();
  const navigate = useNavigate();
  const menuRef = useRef(null);

  /**
   * Extract page title from the URL
   * Example:
   * /data-diagnostic/triangle/raw-data → Raw Data
   */
  const getPageTitle = () => {
    const path = location.pathname;
    const lastSegment = path.substring(path.lastIndexOf("/") + 1);

    return lastSegment
      .replace(/-/g, " ")
      .replace(/\b\w/g, (char) => char.toUpperCase());
  };

  /**
   * Floating dropdown menu items
   */
  const menuItems = [
    {
      label: "Profile",
      icon: "pi pi-user",
      command: () => navigate("/profile"),
    },
    {
      label: "Settings",
      icon: "pi pi-cog",
      command: () => navigate("/settings"),
    },
    {
      separator: true,
    },
    {
      label: "Logout",
      icon: "pi pi-sign-out",
      command: () => handleLogout(),
    },
  ];

  /**
   * Logout handler
   */
  const handleLogout = () => {
    sessionStorage.removeItem("dashboardConfig");
    sessionStorage.clear();
    navigate("/login");
  };

  return (
    <div className="app-header">
      {/* Left Side Title */}
      <div className="header-title">{getPageTitle()}</div>

      {/* Right Side Actions */}
      <div className="header-actions">
        {/* Example Button */}
        <Button icon="pi pi-bell" className="p-button-text" />

        {/* Floating Menu */}
        <Menu model={menuItems} popup ref={menuRef} />

        <Button
          icon="pi pi-user"
          className="p-button-text"
          onClick={(e) => menuRef.current.toggle(e)}
        />

        {/* Logout Button */}
        <Button
         
          icon="pi pi-sign-out"
          className="p-button-text"
          onClick={handleLogout}
        />
      </div>
    </div>
  );
}

// export default Header;
