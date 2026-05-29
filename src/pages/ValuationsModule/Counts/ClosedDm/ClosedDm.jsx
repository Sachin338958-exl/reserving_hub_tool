import { useEffect } from "react";
import { useState } from "react";
import GenericAgGrid from "../../../../components/GenericAgGrid/GenericAgGrid";
import { fetchLocalJsonDynamic } from "../../../../services/api";
import "./ClosedDm.scss";

const ClosedDm = ({ tab, index, level }) => {
  const [rowData, setRowData] = useState([]);
  const [colDefs, setColDefs] = useState([]);

  useEffect(() => {
    loadData();
  }, [index]);

  const loadData = async () => {
    try {
      const data = await fetchLocalJsonDynamic("closedDm.json");
      setRowData(data);
      initializeColumnDefs();
    } catch (err) {
      console.error("Error loading Closed DM data:", err);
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
        headerName: "Cumulative Closed Counts",
        headerTooltip: "Cumulative Closed Counts",
        field: "CumulativeClosedCounts",
        wrapHeaderText: true,
        autoHeaderHeight: true,
        resizable: true,
        valueFormatter: (params) => {
          return new Intl.NumberFormat("en-US").format(params.value);
        },
      },
      {
        headerName: "Selected Closed Counts CDF",
        headerTooltip: "Selected Closed Counts CDF",
        field: "SelectedClosedCountsCDF",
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
        headerName: "Selected Closed Counts % Developed",
        headerTooltip: "Selected Closed Counts % Developed",
        field: "SelectedClosedCountsDeveloped",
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
        headerName: "Closed Counts DM Ultimate",
        headerTooltip: "Closed Counts DM Ultimate",
        field: "ClosedCountsDMUltimate",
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
    let CumulativeClosedCounts = 0;
    let ClosedCountsDMUltimate = 0;

    data.forEach((row) => {
      CumulativeClosedCounts += Number(row.CumulativeClosedCounts) || 0;
      ClosedCountsDMUltimate += Number(row.ClosedCountsDMUltimate) || 0;
    });

    return [
      {
        AccidentPeriod: "Total",
        CumulativeClosedCounts,
        SelectedClosedCountsCDF: "",
        SelectedClosedCountsDeveloped: "",
        ClosedCountsDMUltimate,
      },
    ];
  };

  return (
    <div className="closed-dm-component">
      <GenericAgGrid
        rowData={rowData}
        columnDefs={colDefs}
        pinnedBottomRowData={calculateTotals(rowData)}
        pagination={false}
        paginationPageSize={10}
        domLayout="autoHeight"
        className="closed-dm-grid"
        defaultColDef={{ resizable: true, sortable: false, filter: false }}
      />
    </div>
  );
};

export default ClosedDm;
