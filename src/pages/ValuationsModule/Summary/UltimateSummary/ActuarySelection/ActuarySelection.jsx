// import { useEffect, useMemo } from 'react';
import GenericAgGrid from '../../../../../components/GenericAgGrid/GenericAgGrid';
import { useEffect, useState } from "react";
import { fetchLocalJsonDynamic } from "../../../../../services/api";

const ActuarySelection = ({
  tab,
  index,
  level,
  dataFileName = "actuaryRowData.json",
  totalLossRatio = "77.2%",
  accidentPeriodMinWidth = 100,
  initialData = [],
}) => {
  // Detail rows for the selected source file; totals row is computed at render.
  const [rowData, setRowData] = useState(Array.isArray(initialData) ? initialData : []);
  const hasInitialData = Array.isArray(initialData) && initialData.length > 0;

  useEffect(() => {
    if (hasInitialData) {
      setRowData(initialData);
    }
  }, [hasInitialData, initialData]);

  useEffect(() => {
    if (hasInitialData) {
      return;
    }

    loadData();
  }, [index, dataFileName, hasInitialData]); // Re-run when index changes

  const handleOnCellClicked = (dataC) => {
  };

  const numberFormatter = (params) => {
    // Financial display convention: negative values shown in parentheses.
    const value = Number(params.value) || 0;
    if (value < 0) {
      return `(${Math.abs(value).toLocaleString("en-US")})`;
    }
    return value.toLocaleString("en-US");
  };

  const getMaxAbsValue = (field) => {
    // Used to normalize diverging cell background intensity.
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

    const value = Number(params.value) || 0;

    if (value === 0) {
      return { ...baseStyle, backgroundColor: "#ffffff", color: "#1f2937" };
    }

    const ratio = Math.min(Math.abs(value) / maxAbs, 1);

    let backgroundColor;

    if (value < 0) {
      // Negative values are shaded green; positive values are shaded red.
      const hue = 135;

      // softer start → richer end
      const saturation = Math.round(25 + ratio * 30); // 25 → 55

      // very light → darker (but not harsh)
      const lightness = Math.round(95 - ratio * 55); // 95 → 40

      backgroundColor = `hsl(${hue}, ${saturation}%, ${lightness}%)`;
    } else {
      // keep your existing red logic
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


  const maxIncurredAvE = getMaxAbsValue("incurredAvE");
  const maxUltimateLossMovement = getMaxAbsValue("ultimateLossMovement");

  const columnDefs = [
    {
      headerName: "Accident Period",
      field: "accidentPeriod",
      headerTooltip: "Accident Period",
      minWidth: accidentPeriodMinWidth,
      width: accidentPeriodMinWidth,
      maxWidth: accidentPeriodMinWidth,
      autoHeaderHeight: true,
      wrapHeaderText: true,
      resizable: true,
      pinned: "left",
      cellRenderer: (params) => {
        if (params.node.rowPinned) {
          return "Total";
        }
        return params.value;
      },
    },
    {
      headerName: "Ultimate Premium",
      field: "ultimatePremium",
      headerTooltip: "Ultimate Premium",
      autoHeaderHeight: true,
      wrapHeaderText: true,
      resizable: true,
      cellStyle: { textAlign: "right" },
      valueFormatter: numberFormatter,
    },
    {
      headerName: "Selected Ultimate Loss",
      field: "selectedUltimateLoss",
      headerTooltip: "Selected Ultimate Loss",
      autoHeaderHeight: true,
      wrapHeaderText: true,
      resizable: true,
      cellStyle: { textAlign: "right" },
      valueFormatter: numberFormatter,
    },
    {
      headerName: "Selected Ultimate Loss Ratio",
      field: "selectedUltimateLossRatio",
      headerTooltip: "Selected Ultimate Loss Ratio",
      autoHeaderHeight: true,
      wrapHeaderText: true,
      resizable: true,
      cellStyle: { textAlign: "right" },
    },
    {
      headerName: "Cumulative Incurred Loss",
      field: "cumulativeIncurredLoss",
      headerTooltip: "Cumulative Incurred Loss",
      autoHeaderHeight: true,
      wrapHeaderText: true,
      resizable: true,
      cellStyle: { textAlign: "right" },
      valueFormatter: numberFormatter,
    },
    {
      headerName: "Cumulative Paid Loss",
      field: "cumulativePaidLoss",
      headerTooltip: "Cumulative Paid Loss",
      autoHeaderHeight: true,
      wrapHeaderText: true,
      resizable: true,
      cellStyle: { textAlign: "right" },
      valueFormatter: numberFormatter,
    },
    {
      headerName: "Cumulative Case Outstanding",
      field: "cumulativeCaseOutstanding",
      headerTooltip: "Cumulative Case Outstanding",
      autoHeaderHeight: true,
      wrapHeaderText: true,
      resizable: true,
      cellStyle: { textAlign: "right" },
      valueFormatter: numberFormatter,
    },
    {
      headerName: "IBNR Loss",
      field: "ibnrLoss",
      headerTooltip: "IBNR Loss",
      autoHeaderHeight: true,
      wrapHeaderText: true,
      resizable: true,
      cellStyle: { textAlign: "right" },
      valueFormatter: numberFormatter,
    },
    {
      headerName: "Incurred AvE - Ultimate Loss",
      field: "incurredAvE",
      headerTooltip: "Incurred AvE - Ultimate Loss",
      autoHeaderHeight: true,
      wrapHeaderText: true,
      resizable: true,
      cellStyle: (params) => getDivergingCellStyle(params, maxIncurredAvE),
      valueFormatter: numberFormatter,
    },
    {
      headerName: "Paid AvE - Ultimate Loss",
      field: "paidAvE",
      headerTooltip: "Paid AvE - Ultimate Loss",
      autoHeaderHeight: true,
      wrapHeaderText: true,
      resizable: true,
      cellStyle: { textAlign: "right" },
      valueFormatter: (p) => p.value != null ? `(${Math.abs(p.value).toLocaleString()})` : "",
    },
    {
      headerName: "Ultimate Loss Movement",
      field: "ultimateLossMovement",
      headerTooltip: "Ultimate Loss Movement",
      autoHeaderHeight: true,
      wrapHeaderText: true,
      resizable: true,
      cellStyle: (params) => getDivergingCellStyle(params, maxUltimateLossMovement),
      valueFormatter: numberFormatter,
    },
  ];

  const loadData = async () => {
    try {
      // Fetch from REST API
      const data = await fetchLocalJsonDynamic(dataFileName);
      setRowData(data);
    } catch (err) {
      console.error("Error loading data:", err);
    }
  };

  const calculateTotals = (data) => {
    // Aggregate numeric columns and pin configured ratio text in summary row.
    const numericFields = [
      "ultimatePremium", "selectedUltimateLoss",
      "cumulativeIncurredLoss", "cumulativePaidLoss",
      "cumulativeCaseOutstanding", "ibnrLoss",
      "incurredAvE", "paidAvE", "ultimateLossMovement",
    ];
    const totals = { accidentPeriod: "Total", selectedUltimateLossRatio: totalLossRatio };
    numericFields.forEach((field) => {
      totals[field] = data.reduce((sum, row) => sum + (Number(row[field]) || 0), 0);
    });
    return [totals];
  };

  return (
    <div className="ActuarySelection-component">
      {/* <GenericAgGrid
        rowData={actuaryRowData}
        columnDefs={columnDefs}
        domLayout="autoHeight"
        pinnedBottomRowData={actuaryPinnedBottom}
        rowHeight={36}
        headerHeight={48}
      /> */}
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

export default ActuarySelection;
