
import React, { useEffect, useMemo, useState, useRef } from "react";
import { RadioButton } from "primereact/radiobutton";
import { Checkbox } from "primereact/checkbox";
import GenericAgGrid from "../../../../components/GenericAgGrid/GenericAgGrid";
import "./TriangleTable.scss";

import {
  buildTriangleTable,
  formatTriangleValue,
  getColumnStats,
  getHeatMapColor,
} from "../../helper/traingletablehelper";

const TRIANGLE_API_URL =
  "https://dox7o4zo3n9sn.cloudfront.net/api/transform-triangle";

export default function TriangleTable({ filterOptions }) {
  const [triangleData, setTriangleData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [selectedOption, setSelectedOption] =
    useState("cumulative");

  const [isHeatMap, setIsHeatMap] = useState(false);

  // ✅ optional (for force refresh)
  const gridRef = useRef();

  // ✅ Fetch data
  useEffect(() => {
    if (!filterOptions) return;

    const fetchData = async () => {
      setLoading(true);
      setError(null);

      try {
        const res = await fetch(TRIANGLE_API_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(filterOptions),
        });

        const apiResponse = await res.json();

        const triangleArray =
          selectedOption === "incremental"
            ? apiResponse?.data?.incremental_triangle?.preview || []
            : apiResponse?.data?.cumulative_triangle?.preview || [];

        setTriangleData(
          buildTriangleTable(triangleArray, selectedOption)
        );
      } catch {
        setError("Failed to load data");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [filterOptions, selectedOption]);

  // ✅ Column defs with FIXED HEATMAP TOGGLE
  const columnDefs = useMemo(() => {
    if (!triangleData) return [];

    return [
      {
        field: "year",
        headerName: "Accident Year",
        pinned: "left",
        minWidth: 120,
      },

      ...triangleData.devPeriods.map((period) => {
        const field = String(period);

        const { min, max } = getColumnStats(
          triangleData.rows,
          field
        );

        return {
          field,
          headerName: field,
          minWidth: 80,

          valueFormatter: ({ value }) =>
            formatTriangleValue(value),

          // ✅ ✅ FINAL FIX (important)
          cellStyle: (params) => {
            if (!isHeatMap) {
              return {
                backgroundColor: "transparent",
                color: "inherit",
              };
            }

            return getHeatMapColor(
              Number(params.value),
              min,
              max
            );
          },
        };
      }),
    ];
  }, [triangleData, isHeatMap]);

  const defaultColDef = {
    resizable: true,
    sortable: true,
    flex: 1,
  };

  // ✅ Optional: Force refresh (ensures instant cleanup)
  useEffect(() => {
    if (gridRef.current?.api) {
      gridRef.current.api.refreshCells({ force: true });
    }
  }, [isHeatMap]);

  if (error) return <div>{error}</div>;

  return (
    <div className="triangle-table-container">
      {/* ✅ Controls */}
      <div className="flex gap-4 align-items-center p-2">
        <div className="flex gap-2 align-items-center">
          <RadioButton
            inputId="cum"
            value="cumulative"
            checked={selectedOption === "cumulative"}
            onChange={() =>
              setSelectedOption("cumulative")
            }
          />
          <label htmlFor="cum">Cumulative</label>

          <RadioButton
            inputId="inc"
            value="incremental"
            checked={selectedOption === "incremental"}
            onChange={() =>
              setSelectedOption("incremental")
            }
          />
          <label htmlFor="inc">Incremental</label>
        </div>

        {/* ✅ Heatmap checkbox */}
        <div className="flex gap-2 align-items-center">
          <Checkbox
            inputId="heatmap"
            checked={isHeatMap}
            onChange={(e) => setIsHeatMap(e.checked)}
          />
          <label htmlFor="heatmap">Heat Map</label>
        </div>
      </div>

      {/* ✅ Grid */}
      {loading && <div>Loading...</div>}

      {!loading && triangleData && (
        <GenericAgGrid
          ref={gridRef} // ✅ needed for refresh
          rowData={triangleData.rows}
          columnDefs={columnDefs}
          defaultColDef={defaultColDef}
        />
      )}
    </div>
  );
}