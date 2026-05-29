// src/routes/DataDiagnosticRoutes.jsx
import React, { lazy } from "react";
import { useRoutes } from "react-router-dom";
import ProtectedRoute from "../components/ProtectedRoute/ProtectedRoute";

const DataDiagnostic = lazy(() => import("../pages/DataDiagnostic/DataDiagnostic"));
const Triangle = lazy(() => import("../pages/DataDiagnostic/Triangle/Triangle"));
const Summary = lazy(() => import("../pages/DataDiagnostic/Summary/Summary"));
const RawData = lazy(() => import("../pages/DataDiagnostic/Triangle/RawData/RawData"));
const Diagnostic = lazy(() => import("../pages/DataDiagnostic/Triangle/Diagnostic/Diagnostic"));

const DataDiagnosticRoutes = () => {
  return useRoutes([
    {
      path: "/",
      element: (
        <ProtectedRoute allowedRoles={["user", "admin"]}>
          <DataDiagnostic />
        </ProtectedRoute>
      ),
      children: [
        {
          path: "triangle",
          element: (
            <ProtectedRoute allowedRoles={["user", "admin"]}>
              <Triangle />
            </ProtectedRoute>
          ),
          children: [
            { path: "raw-data", element: <ProtectedRoute allowedRoles={["user", "admin"]}><RawData /></ProtectedRoute> },
            { path: "diagnostic", element: <ProtectedRoute allowedRoles={["user", "admin"]}><Diagnostic /></ProtectedRoute> },
          ],
        },
        { path: "summary", element: <ProtectedRoute allowedRoles={["user", "admin"]}><Summary /></ProtectedRoute> },
      ],
    },
  ]);
};

export default DataDiagnosticRoutes;