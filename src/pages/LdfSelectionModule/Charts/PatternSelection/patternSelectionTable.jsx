import React, {
  useState,
  useEffect,
  useMemo,
  useImperativeHandle,
  forwardRef,
} from "react";
import GenericAgGrid from "../../../../components/GenericAgGrid/GenericAgGrid";
import {
  getSessionBody,
  getDevPeriods,
  getSelectedLdfKey,
  fetchPatternSelectionData,
  fetchCdfCalculation,
  updateCdfAndPercDevOverrides,
  buildSinglePeriodCdfBody,
  buildAllPeriodsCdfBody,
  buildManualSelectionCdfBody,
} from "../../helper/patternSelectionHelpers";

const CLICKABLE_METRICS = [
  "Avg 2",
  "Avg 3",
  "Avg 4",
  "Avg 5",
  "Avg 6",
  "Avg 8",
  "Avg All",
  "Automated Estimate",
  "Benchmark",
  "Prior Selected LDF",
];

const PatternSelectionTable = forwardRef(
  ({ filterOptions = {}, selectedAvgMetrics }, ref ) => {
    const [patternData, setPatternData] = useState([]);
    const [initialPatternData, setInitialPatternData] = useState([]);
    const [cdfOverrides, setCdfOverrides] = useState({});
    const [percDevOverrides, setPercDevOverrides] = useState({});
    const [devPeriods, setDevPeriods] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedMetricByPeriod, setSelectedMetricByPeriod] = useState({});
    const [manualSelectionValues, setManualSelectionValues] = useState({});
    const [manualSelectionActive, setManualSelectionActive] = useState({});
    const [metricMap, setMetricMap] = useState([]);

    useEffect(() => {
      async function loadPatternSelectionData() {
        setLoading(true);
        setError(null);

        try {
          const { preview, periods, metricMap: fetchedMetricMap } = await fetchPatternSelectionData(selectedAvgMetrics);
          setPatternData(preview);
          setInitialPatternData(preview);
          setDevPeriods(periods);
          setMetricMap(fetchedMetricMap);
          setSelectedMetricByPeriod(
            Object.fromEntries(periods.map((period) => [period, "Avg All"])),
          );
        } catch (err) {
          setError(err.message);
        } finally {
          setLoading(false);
        }
      }

      loadPatternSelectionData();
    }, [selectedAvgMetrics]);

    function handleManualSelectionChange(period, value) {
      setManualSelectionValues((prev) => ({
        ...prev,
        [period]: value,
      }));

      if (value !== "") {
        setManualSelectionActive((prev) => ({
          ...prev,
          [period]: true,
        }));
        return;
      }

      setManualSelectionActive((prev) => {
        const updated = { ...prev };
        delete updated[period];
        return updated;
      });
    }

    async function handleCellClick(metric, period) {
      setSelectedMetricByPeriod((prev) => ({
        ...prev,
        [period]: metric,
      }));

      const body = buildSinglePeriodCdfBody({
        patternData,
        metric,
        period,
        metricMap,
      });

      if (!body) {
        return;
      }

      try {
        const preview = await fetchCdfCalculation(
          body,
          "[CDF API] Request body:",
        );
        updateCdfAndPercDevOverrides(
          preview,
          setCdfOverrides,
          setPercDevOverrides,
        );
      } catch (e) {
        console.error("[CDF API] Error:", e);
      }
    }

    async function handleMetricClick(metric) {
      const newSelection = {};
      devPeriods.forEach((period) => {
        newSelection[period] = metric;
      });
      setSelectedMetricByPeriod(newSelection);

      const body = buildAllPeriodsCdfBody({
        patternData,
        devPeriods,
        metric,
        metricMap,
      });

      if (!body) {
        return;
      }

      try {
        const preview = await fetchCdfCalculation(
          body,
          `[CDF API] Single Request body for metric: ${metric}`,
        );
        updateCdfAndPercDevOverrides(
          preview,
          setCdfOverrides,
          setPercDevOverrides,
        );
      } catch (e) {
        console.error("[CDF API] Error:", e);
      }
    }

    async function handleCellValueChanged(params) {
      if (params.data.rowType !== "manual") {
        return;
      }

      const period = params.colDef?.field;
      const value = params.newValue;

      setManualSelectionValues((prev) => {
        const updated = { ...prev };
        if (value === "" || value === null || value === undefined) {
          delete updated[period];
        } else {
          updated[period] = value;
        }
        return updated;
      });

      if (value === "" || value === null || value === undefined) {
        setManualSelectionActive((prev) => {
          const updated = { ...prev };
          delete updated[period];
          return updated;
        });
        return;
      }

      setManualSelectionActive((prev) => ({
        ...prev,
        [period]: true,
      }));

      const body = buildManualSelectionCdfBody({
        period,
        manualValue: value,
      });

      if (!body) {
        return;
      }

      try {
        const preview = await fetchCdfCalculation(
          body,
          `[CDF API] Manual selection request for period: ${period}`,
        );
        updateCdfAndPercDevOverrides(
          preview,
          setCdfOverrides,
          setPercDevOverrides,
        );
      } catch (e) {
        console.error("[CDF API] Manual selection error:", e);
      }
    }

    function handleGridCellClicked(params) {
      if (params.colDef?.field === "metric") {
        params.node.setSelected(true);
      }
    }

    useImperativeHandle(
      ref,
      () => ({
        resetTable: () => {
          setPatternData(initialPatternData);
          setCdfOverrides({});
          setPercDevOverrides({});
          setManualSelectionValues({});
          setManualSelectionActive({});
          setSelectedMetricByPeriod(
            Object.fromEntries(devPeriods.map((period) => [period, "Avg All"])),
          );
        },
      }),
      [initialPatternData, devPeriods],
    );

    const tableRows = useMemo(() => {
    if (!patternData.length || !metricMap.length) return [];

    return metricMap.map(([baseKey, display, conditional]) => {
      const key = baseKey; // conditional is always false

      return {
        display,
        values: devPeriods.map((period) => {
          const found = patternData.find((row) => row.dev_period === period);
          let val = found ? found[key] : "";

          if (display === "Current Selected CDF" && cdfOverrides[period] !== undefined) {
            val = cdfOverrides[period];
            if (
              val !== "" &&
              val !== null &&
              val !== undefined &&
              !isNaN(val)
            ) {
              val = Number(val).toFixed(3);
            }
          } else if (
            display === "% Developed" &&
            percDevOverrides[period] !== undefined
          ) {
            val = percDevOverrides[period];
            if (
              val !== "" &&
              val !== null &&
              val !== undefined &&
              !isNaN(val)
            ) {
              val = (Number(val) * 100).toFixed(1) + "%";
            }
          } else if (
            key === "percentage_developed" ||
            key === "percentage_developed_ex_outlier"
          ) {
            val =
              found && found[key] !== undefined && found[key] !== null
                ? (Number(found[key]) * 100).toFixed(1) + "%"
                : "";
          } else if (
            val !== "" &&
            val !== null &&
            val !== undefined &&
            !isNaN(val)
          ) {
            val = Number(val).toFixed(3);
          }

          return val;
        }),
      };
    });
  }, [
    patternData,
    devPeriods,
    cdfOverrides,
    percDevOverrides,
    metricMap,
  ]);

  const metricValuesByDisplay = useMemo(
    () =>
      Object.fromEntries(tableRows.map((row) => [row.display, row.values])),
    [tableRows],
  );

    function buildGridRow(metric, rowType, values) {
      return {
        metric,
        rowType,
        ...Object.fromEntries(
          devPeriods.map((period, index) => [
            String(period),
            values[index] ?? "",
          ]),
        ),
      };
    }

    const gridRowData = useMemo(() => {
      const rows = [];

      tableRows.forEach((row) => {
        if (row.display === "Selection Criteria") {
          return;
        }

        if (row.display === "Prior Selected LDF") {
          rows.push(buildGridRow(row.display, "metric", row.values));
          rows.push(
            buildGridRow(
              "Manual Selection",
              "manual",
              devPeriods.map((period) => manualSelectionValues[period] || ""),
            ),
          );
          return;
        }

        rows.push(buildGridRow(row.display, "metric", row.values));
      });

      // Add special rows
      rows.push(
        buildGridRow(
          "Current Selection Criteria",
          "selectionCriteria",
          devPeriods.map((period) =>
            manualSelectionActive[period]
              ? "Manual Selection"
              : selectedMetricByPeriod[period],
          ),
        ),
      );

      rows.push(
        buildGridRow(
          "Current Selected LDF",
          "selectedLdf",
          devPeriods.map((period, index) => {
            if (manualSelectionActive[period]) {
              return manualSelectionValues[period] || "";
            }

            const selectedMetric = selectedMetricByPeriod[period];
            return metricValuesByDisplay[selectedMetric]?.[index] ?? "";
          }),
        ),
      );

      return rows;
    }, [
      tableRows,
      devPeriods,
      manualSelectionActive,
      manualSelectionValues,
      metricValuesByDisplay,
      selectedMetricByPeriod,
    ]);

    const gridColumnDefs = useMemo(() => {
      const baseMetricColumn = {
        headerName: "Metric",
        field: "metric",
        pinned: "left",
        minWidth: 110,
        maxWidth: 140,
        flex: 0,
        sortable: false,
        filter: false,
        suppressMovable: true,
        cellRenderer: (params) => {
          const isClickable =
            params.data.rowType === "metric" &&
            CLICKABLE_METRICS.includes(params.value);
          const isSelected = Object.values(selectedMetricByPeriod).every(
            (metric) => metric === params.value,
          );

          return (
            <span
              onClick={
                isClickable ? () => handleMetricClick(params.value) : undefined
              }
            >
              {params.value}
            </span>
          );
        },
        cellStyle: (params) => {
          const isSelected = Object.values(selectedMetricByPeriod).every(
            (metric) => metric === params.value,
          );

          if (params.data.rowType === "metric" && isSelected) {
            return {
              background: "#a6d608",
              color: "#222",
            };
          }

          return null;
        },
      };

      const periodColumns = devPeriods.map((period) => ({
        headerName: String(period),
        field: String(period),
        minWidth: 70,
        flex: 1,
        sortable: false,
        filter: false,
        suppressMovable: true,
        editable: (params) => params.data.rowType === "manual",
        cellEditor: "agTextCellEditor",
        valueParser: (params) => params.newValue,
        cellRenderer: (params) => {
          const isClickable =
            params.data.rowType === "metric" &&
            CLICKABLE_METRICS.includes(params.data.metric);

          return (
            <span
              onClick={
                isClickable
                  ? () => handleCellClick(params.data.metric, period)
                  : undefined
              }
              style={{
                display: "block",
                top: "0px",
                left: "0px",
                touchAction: "none",
                width: "100%",
                height: "100%",
                padding:
                  params.data.rowType === "manual" ? "8px 6px" : undefined,
                cursor:
                  params.data.rowType === "manual"
                    ? "text"
                    : isClickable
                      ? "pointer"
                      : "default",
              }}
            >
              {params.value}
            </span>
          );
        },
        cellStyle: (params) => {
          if (params.data.rowType === "manual") {
            return {
              background: "#fff",
              border: "1px solid #ccc",
              borderRadius: "4px",
              color: "#000",
              boxSizing: "border-box",
            };
          }

          const isSelected =
            params.data.rowType === "metric" &&
            selectedMetricByPeriod[period] === params.data.metric;

          if (isSelected) {
            return {
              background: "#a6d608",
              color: "#222",
            };
          }

          return null;
        },
      }));

      return [baseMetricColumn, ...periodColumns];
    }, [
      devPeriods,
      manualSelectionValues,
      selectedMetricByPeriod,
      handleCellClick,
      handleMetricClick,
    ]);

    return (
      <GenericAgGrid
        rowData={gridRowData}
        columnDefs={gridColumnDefs}
        defaultColDef={{
          resizable: true,
          sortable: false,
          filter: false,
          flex: 1,
          minWidth: 70,
        }}
        domLayout="autoHeight"
        rowSelection="single"
        onCellClicked={handleGridCellClicked}
        onCellValueChanged={handleCellValueChanged}
        singleClickEdit={true}
        rowHeight={40}
        headerHeight={40}
      />
    );
  }
);

export default PatternSelectionTable;