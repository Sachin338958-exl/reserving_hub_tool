import { Navigate, Outlet } from "react-router-dom";
import { useDashboard } from "../DashboardContext/DashboardContext";
import "./DashboardGuard.scss";

const DashboardGuard = () => {
  const { isConfigured } = useDashboard();

  // Redirect users back to dashboard setup until required filters are configured.
  if (!isConfigured) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
};

export default DashboardGuard;