import CurveFittingData from "../../../../../constants/curveFittingData";
import React, { useMemo } from "react";
import { AgGridReact } from "ag-grid-react";

const formatMetricName = (key) => {
  if (key.startsWith("volume_ldf_avg_")) {
    const suffix = key.replace("volume_ldf_avg_", "");
    return `Volume Average ${suffix}`;
  }

  if (key.startsWith("ldf_avg_")) {
    const suffix = key.replace("ldf_avg_", "");
    return `Average ${suffix}`;
  }

  return key;
};

const transformData = (preview) => {
  const devPeriods = preview.map((item) => item.dev_period);

  const metricMap = {};

  preview.forEach((row) => {
    Object.entries(row).forEach(([key, value]) => {
      if (key === "dev_period") return;

      if (!metricMap[key]) {
        metricMap[key] = {
          metric_key: key,
          metric_name: formatMetricName(key),
        };
      }

      metricMap[key][row.dev_period] = value;
    });
  });

  return {
    rowData: Object.values(metricMap),
    devPeriods,
  };
};

const generateColumnDefs = (devPeriods) => [
  {
    headerName: "Metric",
    field: "metric_name",
    checkboxSelection: true,
    pinned: "left",
    width: 220,
  },
  ...devPeriods.map((dp) => ({
    headerName: dp,
    field: dp,
    width: 140,
    valueFormatter: (p) =>
      typeof p.value === "number" ? p.value.toFixed(4) : p.value,
  })),
];

export default function MetricGrid({ onMetricSelect }) {
  const { rowData, devPeriods } = useMemo(
    () => transformData(CurveFittingData.preview),
    [],
  );

  const columnDefs = useMemo(
    () => generateColumnDefs(devPeriods),
    [devPeriods],
  );

  const onSelectionChanged = (event) => {
    const selectedMetric = event.api.getSelectedRows();
    //console.log("Selected Metric:", selectedMetric);

    if (selectedMetric && onMetricSelect) {
      onMetricSelect(selectedMetric); // ← SEND TO PARENT ✅
    }

    // ✅ Stop click bubbling (important!)
    if (event.event?.stopPropagation) {
      event.event.stopPropagation();
    }
  };

  return (
    <div className="ag-theme-alpine" style={{ height: 500 }}>
      <AgGridReact
        rowData={rowData}
        columnDefs={columnDefs}
        rowSelection="single"
        suppressRowClickSelection={true}
        onSelectionChanged={onSelectionChanged}
      />
    </div>
  );
}
