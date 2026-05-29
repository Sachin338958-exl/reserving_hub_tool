
import React, { useState, useEffect, useMemo } from "react";
import { ToggleButton } from "primereact/togglebutton";
import { Checkbox } from "primereact/checkbox";
import { Dropdown } from "primereact/dropdown";

import { AgGridReact } from "ag-grid-react";
// import "ag-grid-community/styles/ag-grid.css";
// import "ag-grid-community/styles/ag-theme-alpine.css";

import OutlierConfidenceInterval from "../../../../constants/OutlierConfInterval";

import {
  extractNumericValue,
  getColumnStatsMap,
  getHeatMapColor,
  getOutlierStyle,
} from "../../helper/incrementAgeToAgeHelper";

const IncrementAgeToAgeTable = ({ filterOptions = {} }) => {
  const [flatData, setFlatData] = useState([]);
  const [years, setYears] = useState([]);
  const [periods, setPeriods] = useState([]);

  const [selectedOption, setSelectedOption] = useState("link");
  const [confidence, setConfidence] = useState("5%"); 

  const [isHeatMap, setIsHeatMap] = useState(false);
  const [selectedCells, setSelectedCells] = useState([]);

  const [loading, setLoading] = useState(true);

  // ✅ Payload mapper (IMPORTANT)
  const mapPayload = (filters, confidenceVal) => ({
    ...filters,
    confidence_interval: confidenceVal,
  });

  // ✅ Fetch API
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);

      const apiUrl =
        selectedOption === "reported"
          ? "https://dox7o4zo3n9sn.cloudfront.net/api/reported-lr"
          : "https://dox7o4zo3n9sn.cloudfront.net/api/link-ratio";

      const payload = mapPayload(filterOptions, confidence); 

      const res = await fetch(apiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const apiData = await res.json();
      const data = apiData?.data?.preview || [];

      const yearSet = new Set();
      const periodSet = new Set();

      data.forEach((d) => {
        yearSet.add(d.accident_year);
        periodSet.add(d.dev_period);
      });

      setFlatData(data);
      setYears([...yearSet].sort((a, b) => a - b));
      setPeriods([...periodSet].sort((a, b) => a - b));

      setLoading(false);
    };

    fetchData();
  }, [filterOptions, selectedOption, confidence]); 

  // ✅ Build rowData
  const rowData = useMemo(() => {
    if (!flatData.length) return [];

    return years.map((year) => {
      const row = { year };

      periods.forEach((p) => {
        const found = flatData.find(
          (d) =>
            d.accident_year === year &&
            d.dev_period === p
        );

        if (selectedOption === "link") {
          row[p] = found?.inc_dev_factor ?? null;
        } else {
          row[p] =
            found?.reported_lr != null
              ? found.reported_lr * 100
              : null;
        }
      });

      return row;
    });
  }, [flatData, years, periods, selectedOption]);

  // ✅ Maps
  const dataMap = useMemo(() => {
    const map = new Map();
    flatData.forEach((d) => {
      map.set(`${d.accident_year}-${d.dev_period}`, d);
    });
    return map;
  }, [flatData]);

  const statsMap = useMemo(() => {
    return getColumnStatsMap(rowData, periods);
  }, [rowData, periods]);

  // ✅ Columns
  const columnDefs = useMemo(() => {
    if (!periods.length) return [];

    return [
      {
        headerName: "Accident Year",
        field: "year",
        pinned: "left",
      },
      ...periods.map((p) => ({
        headerName: String(p),
        field: String(p),

        valueFormatter: (params) => {
          if (params.value == null) return "";

          return selectedOption === "reported"
            ? `${params.value.toFixed(1)}%`
            : Number(params.value).toFixed(3);
        },

        cellStyle: (params) => {
          const year = params.data?.year;
          const period = params.colDef.field;

          const item = dataMap.get(`${year}-${period}`);

          const isClicked = selectedCells.some(
            (c) => c.year === year && c.period === period
          );

          // ✅ Outlier / click
          const style = getOutlierStyle(
            item,
            selectedOption,
            isClicked
          );
          if (style) return style;

          // ✅ Heatmap
          if (isHeatMap) {
            const val = extractNumericValue(params.value);
            const { min, max } =
              statsMap[period] || { min: 0, max: 1 };

            return getHeatMapColor(val, min, max);
          }

          return { backgroundColor: "transparent" };
        },
      })),
    ];
  }, [periods, selectedOption, isHeatMap, selectedCells, dataMap, statsMap]);

  // ✅ Cell click
  const handleCellClick = (params) => {
    if (!params.data || params.colDef.field === "year") return;

    const year = params.data.year;
    const period = params.colDef.field;

    setSelectedCells((prev) => {
      const exists = prev.find(
        (c) => c.year === year && c.period === period
      );

      return exists
        ? prev.filter(
            (c) => !(c.year === year && c.period === period)
          )
        : [...prev, { year, period }];
    });
  };

  return (
    <div>
      {/* ✅ Toolbar */}
      <div className="flex flex-row gap-2 p-3">
        {/* ✅ Confidence Dropdown BACK */}
        <Dropdown
          value={confidence}
          options={OutlierConfidenceInterval}
          onChange={(e) => setConfidence(e.value)}
          placeholder="Confidence"
        />

        <ToggleButton
          checked={selectedOption === "reported"}
          onChange={(e) =>
            setSelectedOption(e.value ? "reported" : "link")
          }
          onLabel="Reported LR"
          offLabel="Link Ratio"
          // style={{ marginLeft: 10 }}
        />

        {/* <span style={{ marginLeft: 20 }}> */}
          <Checkbox
            checked={isHeatMap}
            onChange={(e) => setIsHeatMap(e.checked)}
          />
          <label > Heat Map </label>
        {/* </span> */}
      </div>

      {/* ✅ Grid */}
      {loading ? (
        <div>Loading...</div>
      ) : (
        <div
          className="ag-theme-alpine"
          style={{ height: 500 }}
        >
          <AgGridReact
            rowData={rowData}
            columnDefs={columnDefs}
            onCellClicked={handleCellClick}
          />
        </div>
      )}
    </div>
  );
};

export default IncrementAgeToAgeTable;