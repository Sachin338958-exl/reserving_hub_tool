import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { menuItems } from "../../constants/sideMenuList";
import "../SideMenu/SideMenu.scss"; // adjust path
import { Tooltip } from "primereact/tooltip";
import { Badge } from "primereact/badge";
import { useDashboard } from "../../pages/Dashboard/DashboardContext/DashboardContext";

const SidebarMenu = ({ collapsed }) => {
  const [openMenus, setOpenMenus] = useState({});
  const navigate = useNavigate();
  const location = useLocation();
  const { isConfigured } = useDashboard();

  // Reset all open menus when sidebar collapses
  useEffect(() => {
    if (collapsed) {
      setOpenMenus({});
    }
  }, [collapsed]);

  // Toggle menu with hybrid accordion behavior
  const toggleMenu = (item) => {

    if (!isConfigured) {
      return;// alert("Please complete the dashboard setup first.");
    }

    const hasChildren = item.children && item.children.length > 0;
    setOpenMenus((prev) => {
      if (hasChildren) {
        return {
          ...prev,
          [item.id]: !prev[item.id],
        };
      }
      return {};
    });

    if (!hasChildren) {
      navigate(item.path);
    }
  };

  // Recursive rendering of menu items
  const renderMenuItems = (items, level = 0) => {
    return (
      <ul className={`submenu level-${level}`}>
        {items.map((item) => {
          const hasChildren = item.children && item.children.length > 0;
          const isActive = location.pathname === item.path;

          return (
            <li key={item.id}>
              <div
                className={`menu-item ${isActive ? "active" : ""}${!isConfigured ? "disabled" : ""}`}
                onClick={() => toggleMenu(item)}
                data-pr-tooltip={item.label}
                data-pr-position="right"
              >
                <i className={item.icon}></i>

                {!collapsed && <span>{item.label}</span>}

                {/* Show arrow only if there are children */}
                {hasChildren && !collapsed && (
                  <i
                    className={`pi ${
                      openMenus[item.id]
                        ? "pi-chevron-down"
                        : "pi-chevron-right"
                    } collapse-arrow`}
                  />
                )}
              </div>
              <Tooltip target=".menu-item" />
              {/* Render children recursively if open */}
              {hasChildren &&
                openMenus[item.id] &&
                renderMenuItems(item.children, level + 1)}
            </li>
          );
        })}
      </ul>
    );
  };

  return <div className="menu-list">{renderMenuItems(menuItems)}</div>;
};

export default SidebarMenu;
