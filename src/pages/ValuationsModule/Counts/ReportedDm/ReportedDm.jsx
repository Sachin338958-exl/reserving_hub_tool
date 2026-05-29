import { useEffect } from "react";
import { useState } from "react";
import GenericAgGrid from "../../../../components/GenericAgGrid/GenericAgGrid";
import { fetchLocalJsonDynamic } from "../../../../services/api";
import "./ReportedDm.scss";

const ReportedDm = ({ tab, index, level }) => {
  const [rowData, setRowData] = useState([]);
  const [colDefs, setColDefs] = useState([]);

  useEffect(() => {
    loadData();
  }, [index]);

  const loadData = async () => {
    try {
      const data = await fetchLocalJsonDynamic("reportedDm.json");
      setRowData(data);
      initializeColumnDefs();
    } catch (err) {
      console.error("Error loading Reported DM data:", err);
    }
  };

  const initializeColumnDefs = () => {
    const columnDefinitions = [
      {
        headerName: "Accident Period",
        headerTooltip: "Accident Period",
        field: "AccidentPeriod",
        wrapHeaderText: true,
        autoHeaderHeight: true,
        resizable: true,
        width: 150,
        cellRenderer: (params) => {
          if (params.node.rowPinned) {
            return "Total";
          }
          return params.value;
        },
      },
      {
        headerName: "Cumulative Reported Counts",
        headerTooltip: "Cumulative Reported Counts",
        field: "CumulativeReportedCounts",
        wrapHeaderText: true,
        autoHeaderHeight: true,
        resizable: true,
        valueFormatter: (params) => {
          return new Intl.NumberFormat("en-US").format(params.value);
        },
      },
      {
        headerName: "Selected Reported Counts CDF",
        headerTooltip: "Selected Reported Counts CDF",
        field: "SelectedReportedCountsCDF",
        wrapHeaderText: true,
        autoHeaderHeight: true,
        resizable: true,
        cellRenderer: (params) => {
          if (params.node?.rowPinned) {
            return "";
          }
          return params.value ? params.value.toFixed(3) : params.value;
        },
      },
      {
        headerName: "Selected Reported Counts % Developed",
        headerTooltip: "Selected Reported Counts % Developed",
        field: "SelectedReportedCountsDeveloped",
        wrapHeaderText: true,
        autoHeaderHeight: true,
        resizable: true,
        cellRenderer: (params) => {
          if (params.node?.rowPinned) {
            return "";
          }
          return params.value;
        },
      },
      {
        headerName: "Reported Counts DM Ultimate",
        headerTooltip: "Reported Counts DM Ultimate",
        field: "ReportedCountsDMUltimate",
        wrapHeaderText: true,
        autoHeaderHeight: true,
        resizable: true,
        valueFormatter: (params) => {
          return new Intl.NumberFormat("en-US").format(params.value);
        },
      },
    ];

    setColDefs(columnDefinitions);
  };

  const calculateTotals = (data) => {
    let CumulativeReportedCounts = 0;
    let ReportedCountsDMUltimate = 0;

    data.forEach((row) => {
      CumulativeReportedCounts += Number(row.CumulativeReportedCounts) || 0;
      ReportedCountsDMUltimate += Number(row.ReportedCountsDMUltimate) || 0;
    });

    return [
      {
        AccidentPeriod: "Total",
        CumulativeReportedCounts,
        SelectedReportedCountsCDF: "",
        SelectedReportedCountsDeveloped: "",
        ReportedCountsDMUltimate,
      },
    ];
  };

  return (
    <div className="reported-dm-component">
      <GenericAgGrid
        rowData={rowData}
        columnDefs={colDefs}
        pinnedBottomRowData={calculateTotals(rowData)}
        pagination={false}
        paginationPageSize={10}
        domLayout="autoHeight"
        className="reported-dm-grid"
        defaultColDef={{ resizable: true, sortable: false, filter: false }}
      />
    </div>
  );
};

export default ReportedDm;
