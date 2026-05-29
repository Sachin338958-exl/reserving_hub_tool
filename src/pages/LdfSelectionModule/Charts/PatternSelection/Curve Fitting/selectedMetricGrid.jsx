import React, { useState, useEffect } from "react";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Checkbox } from "primereact/checkbox";

import "primereact/resources/themes/lara-light-blue/theme.css";
import "primereact/resources/primereact.min.css";
import "primeicons/primeicons.css";

export default function SelectedMetricGrid({ data }) {
  const actualData = Array.isArray(data) ? data[0] : data;

  const [tableData, setTableData] = useState([]);

  useEffect(() => {
    if (!actualData) return;

    const keys = Object.keys(actualData).filter((k) =>
      Number.isFinite(Number(k))
    );

    const newRow = {
      label: actualData.metric_name || "Selected Pattern",
      values: Object.fromEntries(keys.map((k) => [k, actualData[k]])),
      selected: Object.fromEntries(keys.map((k) => [k, true])),
    };

    setTableData([newRow]);
  }, [data]);

  if (!tableData.length) return null;

  const keys = Object.keys(tableData[0].values);

  const cellTemplate = (rowData, column) => {
    const field = column.field;

    if (field === "label") {
      return rowData.label;
    }

    const value = rowData.values[field];
    const checked = rowData.selected[field];

    return (
      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
        <Checkbox
          checked={checked}
          onChange={(e) => {
            const updated = [...tableData];

            updated[0] = {
              ...updated[0],
              selected: {
                ...updated[0].selected,
                [field]: e.checked,
              },
            };

            setTableData(updated);
          }}
          className="small-checkbox"
        />

        <span>
          {!isNaN(value)
            ? Number(value).toFixed(3)
            : value}
        </span>
      </div>
    );
  };

  return (
    <>
      {/* ✅ Small checkbox styling */}
      {/* <style>
        {`
          .small-checkbox .p-checkbox-box {
            width: 14px;
            height: 14px;
          }
          .small-checkbox .p-checkbox-icon {
            font-size: 10px;
          }
        `}
      </style> */}

      <DataTable value={tableData} responsiveLayout="scroll">

        {/* ✅ First column (CENTERED HEADER ✅) */}
        <Column
          field="label"
          header="Selected Pattern"
          body={cellTemplate}
          headerStyle={{
            backgroundColor: "#f5f5f5",
            color: "#000",
            width: "240px",
            whiteSpace: "normal",
            textAlign: "center"   // ✅ ✅ FIX HERE
          }}
          style={{ textAlign: "left" }} // keep values left aligned
        />

        {/* ✅ Dynamic columns */}
        {keys.map((key) => (
          <Column
            key={key}
            field={key}
            header={key}
            body={cellTemplate}
            headerStyle={{
              backgroundColor: "#f5f5f5",
              color: "#000",
              textAlign: "center",
              fontSize: "10px",
            }}
            style={{ textAlign: "center" }}
          />
        ))}

      </DataTable>
    </>
  );
};