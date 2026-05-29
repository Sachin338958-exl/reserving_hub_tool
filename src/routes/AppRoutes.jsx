
// src/routes/AppRoutes.jsx
import React, { Suspense, lazy } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import ProtectedRoute from "../components/ProtectedRoute/ProtectedRoute";
import { DashboardProvider } from "../pages/Dashboard/DashboardContext/DashboardContext";
import DashboardGuard from "../pages/Dashboard/DashboardGuard/DashboardGuard";
import DashboardContent from "../pages/Dashboard/DashboardContent/DashboardContent";

// Core pages
const Dashboard = lazy(() => import("../pages/Dashboard/Dashboard"));
const Login = lazy(() => import("../pages/Login/Login"));
const Admin = lazy(() => import("../pages/Admin/Admin"));
const NotFound = lazy(() => import("../layout/NotFound/NotFound"));

// Modules
const DataDiagnosticRoutes = lazy(() => import("./DataDiagnosticRoutes"));
const LdfSelectionModule = lazy(() => import("../pages/LdfSelectionModule/LdfSelectionModule"));
const ValuationsModule = lazy(() => import("../pages/ValuationsModule/ValuationsModule"));
const ManagementReporting = lazy(() => import("../pages/ManagementReporting/ManagementReporting"));

const AppRoutes = () => {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <Routes>
        {/* Redirect root */}
        <Route path="/" element={<Navigate to="/Summary" />} />

        {/* Public route */}
        <Route path="/login" element={<Login />} />

        {/* Protected Dashboard */}
        <Route
          path="/Summary/*"
          element={
            <ProtectedRoute allowedRoles={["user", "admin"]}>
              <DashboardProvider>
                <Dashboard />
              </DashboardProvider>

            </ProtectedRoute>
          }
        >
          <Route index element={<DashboardContent />} />
          {/* 🔒 BLOCKED UNTIL DASHBOARD CONFIG DONE */}
          <Route element={<DashboardGuard />}>
            <Route path="ldf-selection" element={<LdfSelectionModule />} />
            <Route path="data-diagnostic/*" element={<DataDiagnosticRoutes />} />
            <Route path="valuation" element={<ValuationsModule />} />
            <Route path="management-reporting" element={<ManagementReporting />} />
          </Route>
          {/* Modules */}
          {/* ✅ SIMPLE MODULE (no nested routes) */}
          {/* <Route path="ldf-selection" element={<LdfSelectionModule />} /> */}
          {/* ✅ NESTED MODULE */}
          {/* <Route path="data-diagnostic/*" element={<DataDiagnosticRoutes />} /> */}
          {/* ✅ SIMPLE MODULE (no nested routes) */}
          {/* <Route path="valuation" element={<ValuationsModule />} /> */}

          {/* Default dashboard landing */}
          {/* <Route index element={<div style={{ margin: "auto" }}>Dashboard Home</div>} /> */}

          {/* ✅ Dashboard-specific 404 */}
          <Route path="*" element={<NotFound />} />
        </Route>

        {/* Admin */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <Admin />
            </ProtectedRoute>
          }
        />

        {/* ✅ GLOBAL 404 → Redirect to Login */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </Suspense>
  );
};

export default AppRoutes;