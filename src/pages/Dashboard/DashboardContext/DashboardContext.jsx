import { createContext, useContext, useState } from "react";
import "./DashboardContext.scss";

// Central store for dashboard filter/profile configuration used across routes.
const DashboardContext = createContext();

export const DashboardProvider = ({ children }) => {
  const [dashboardConfig, setDashboardConfig] = useState(null);

  // Guard flag: downstream valuation routes should only open after filters are submitted.
  const isConfigured = !!dashboardConfig;

  const updateConfig = (data) => {
    setDashboardConfig(data);
  };

  const resetConfig = () => {
    setDashboardConfig(null);
  };

  return (
    <DashboardContext.Provider
      value={{
        dashboardConfig,
        isConfigured,
        updateConfig,
        resetConfig
      }}
    >
      {children}
    </DashboardContext.Provider>
  );
};

export const useDashboard = () => useContext(DashboardContext);