import { useEffect, useMemo, useState } from "react";
import GenericAgGrid from "../../../../../components/GenericAgGrid/GenericAgGrid";
import { fetchLocalJsonDynamic } from "../../../../../services/api";
import "../../UltimateSummary/UltimateSummary.scss";

const numericFields = [
  "ultimateLossMovement",
  "experience",
  "assumptions",
  "methodChange",
  "claimSpecific",
  "largeLoss",
  "latency",
];

const Loss = () => {
  // Toggle between Actuary-selected and Machine-recommended datasets.
  const [mode, setMode] = useState("Actuary");
  const [rowData, setRowData] = useState([]);

  useEffect(() => {
  }, []);

  useEffect(() => {
    const loadData = async () => {
      // File source is mode-dependent to compare movement drivers.
      const fileName =
        mode === "Actuary"
          ? "analysisOfChangeLossSelected.json"
          : "analysisOfChangeLossMachineRecommended.json";

      const data = await fetchLocalJsonDynamic(fileName);
      setRowData(Array.isArray(data) ? data : []);
    };

    loadData();
  }, [mode]);

  const handleOnCellClicked = (dataC) => {
  };

  const numberFormatter = (params) => {
    // Financial display convention: negatives are wrapped in parentheses.
    const value = params.value;

    if (value === null || value === undefined || value === "") {
      return "-";
    }

    const numericValue = Number(value);
    if (Number.isNaN(numericValue)) {
      return value;
    }

    if (numericValue < 0) {
      return `(${Math.abs(numericValue).toLocaleString("en-US")})`;
    }

    return numericValue.toLocaleString("en-US");
  };

  const getMaxAbsValue = (field) => {
    // Normalize heat-map intensity using current dataset max absolute value.
    const maxAbs = rowData.reduce((max, row) => {
      const value = Math.abs(Number(row[field]) || 0);
      return Math.max(max, value);
    }, 0);

    return maxAbs || 1;
  };

  const getDivergingCellStyle = (params, maxAbs) => {
    const baseStyle = { textAlign: "right" };

    if (params.node?.rowPinned) {
      return baseStyle;
    }

    if (params.value === null || params.value === undefined || params.value === "") {
      return baseStyle;
    }

    const value = Number(params.value) || 0;

    if (value === 0) {
      return { ...baseStyle, backgroundColor: "#ffffff", color: "#1f2937" };
    }

    const ratio = Math.min(Math.abs(value) / maxAbs, 1);

    let backgroundColor;

    if (value < 0) {
      const hue = 135;
      const saturation = Math.round(25 + ratio * 30);
      const lightness = Math.round(95 - ratio * 55);

      backgroundColor = `hsl(${hue}, ${saturation}%, ${lightness}%)`;
    } else {
      const hue = 8;
      const saturation = Math.round(30 + ratio * 30);
      const lightness = Math.round(96 - ratio * 31);

      backgroundColor = `hsl(${hue}, ${saturation}%, ${lightness}%)`;
    }

    return {
      ...baseStyle,
      backgroundColor,
      color: ratio > 0.75 ? "#ffffff" : "#111827",
      fontWeight: 500,
    };
  };

  const maxUltimateLossMovement = getMaxAbsValue("ultimateLossMovement");

  const columnDefs = useMemo(
    () => [
      {
        headerName: "Accident Period",
        field: "accidentPeriod",
        pinned: "left",
        minWidth: 140,
        cellRenderer: (params) => (params.node.rowPinned ? "Total" : params.value),
        autoHeaderHeight: true,
        wrapHeaderText: true,
      },
      {
        headerName: "Ultimate Loss Movement",
        field: "ultimateLossMovement",
        valueFormatter: numberFormatter,
        cellStyle: (params) => getDivergingCellStyle(params, maxUltimateLossMovement),
        autoHeaderHeight: true,
        wrapHeaderText: true,
      },
      {
        headerName: "Experience",
        field: "experience",
        valueFormatter: numberFormatter,
        cellStyle: { textAlign: "right" },
        autoHeaderHeight: true,
        wrapHeaderText: true,
      },
      {
        headerName: "Assumptions",
        field: "assumptions",
        valueFormatter: numberFormatter,
        cellStyle: { textAlign: "right" },
        autoHeaderHeight: true,
        wrapHeaderText: true,
      },
      {
        headerName: "Method Change",
        field: "methodChange",
        valueFormatter: numberFormatter,
        cellStyle: { textAlign: "right" },
        autoHeaderHeight: true,
        wrapHeaderText: true,
      },
      {
        headerName: "Claim Specific",
        field: "claimSpecific",
        valueFormatter: numberFormatter,
        cellStyle: { textAlign: "right" },
        autoHeaderHeight: true,
        wrapHeaderText: true,
      },
      {
        headerName: "Large Loss",
        field: "largeLoss",
        valueFormatter: numberFormatter,
        cellStyle: { textAlign: "right" },
        autoHeaderHeight: true,
        wrapHeaderText: true,
      },
      {
        headerName: "Latency",
        field: "latency",
        valueFormatter: numberFormatter,
        cellStyle: { textAlign: "right" },
        autoHeaderHeight: true,
        wrapHeaderText: true,
      },
    ],
    [maxUltimateLossMovement]
  );

  const calculateTotals = (data) => {
    // Pinned total row sums each numeric driver across accident periods.
    const totals = { accidentPeriod: "Total" };
    numericFields.forEach((field) => {
      totals[field] = data.reduce((sum, row) => {
        const value = Number(row[field]);
        return sum + (Number.isNaN(value) ? 0 : value);
      }, 0);
    });
    return [totals];
  };

  return (
    <div className="AnalysisOfChange-Loss-component">
      <div className="UltimateSummary-component py-4">
        <div className="toggle-container">
          <button
            className={`toggle-btn ${mode === "Actuary" ? "active" : ""}`}
            onClick={() => setMode("Actuary")}
          >
            Actuary Selection
          </button>

          <button
            className={`toggle-btn ${mode === "Machine" ? "active" : ""}`}
            onClick={() => setMode("Machine")}
          >
            Machine Recommendation
          </button>
        </div>
      </div>

      <GenericAgGrid
        rowData={rowData}
        columnDefs={columnDefs}
        pinnedBottomRowData={calculateTotals(rowData)}
        suppressHorizontalScroll={false}
        pagination={false}
        paginationPageSize={10}
        onCellClicked={handleOnCellClicked}
        paginationPageSizeSelector={[5, 10, 20, 50, 100]}
        rowSelection="multiple"
        domLayout="autoHeight"
        defaultColDef={{ resizable: false, sortable: false, filter: false }}
        tooltipShowDelay={500}
        tooltipShowMode={"whenTruncated"}
      />
    </div>
  );
};

export default Loss;
