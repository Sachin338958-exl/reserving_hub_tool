import { useEffect, useState } from "react";
import { AgGridReact } from "ag-grid-react";
import GenericAgGrid from "../../components/GenericAgGrid/GenericAgGrid";
import { API_URLS } from "../../constants/api-urls";
import { get, fetchLocalJson } from "../../services/api"; // <-- import fetchLocalJson
import "ag-grid-community/styles/ag-theme-alpine.css";
import TabsWithFloatingMenu from "./TabsWithFloatingMenu/TabsWithFloatingMenu";
import { Outlet } from "react-router-dom";
import "./DataDiagnostic.scss";
const DataDiagnostic = () => {
  useEffect(() => {}, []);

  return (
    <div className="DataDiagnostic-component">
      <Outlet />
      {/* <TabsWithFloatingMenu /> */}
    </div>
  );
};

export default DataDiagnostic;
