import { useEffect, useState } from "react";
import GenericAgGrid from "../../../../../../components/GenericAgGrid/GenericAgGrid";
import { fetchLocalJsonDynamic } from "../../../../../../services/api";
import "./IncurredLoss.scss";

const IncurredLoss = ({ tab, index, level }) => {
  const [rowData, setRowData] = useState([]);
  const [colDefs, setColDefs] = useState([]);

  useEffect(() => {
    loadData();
  }, [index]);

  const loadData = async () => {
    try {
      const data = await fetchLocalJsonDynamic(
        "summaryActualVsExpectedIncurredLoss.json"
      );
      setRowData(data);
      initializeColumnDefs(data);
    } catch (err) {
      console.error("Error loading Incurred Loss data:", err);
    }
  };

  const initializeColumnDefs = (data) => {
    const columnDefinitions = [
      {
        headerName: "Accident Period",
        headerTooltip: "Accident Period",
        field: "AccidentPeriod",
        wrapHeaderText: true,
        autoHeaderHeight: true,
        resizable: true,
        minWidth: 110,
        cellRenderer: (params) => {
          if (params.node.rowPinned) return "Total";
          return params.value;
        },
      },
      {
        headerName: "Prior Cumulative Incurred Loss",
        headerTooltip: "Prior Cumulative Incurred Loss",
        field: "PriorCumulativeIncurredLoss",
        wrapHeaderText: true,
        autoHeaderHeight: true,
        resizable: true,
        cellRenderer: (params) => {
          if (params.value === null || params.value === undefined) return "";
          return new Intl.NumberFormat("en-US").format(params.value);
        },
      },
      {
        headerName: "Selected Incurred Loss LDF",
        headerTooltip: "Selected Incurred Loss LDF",
        field: "SelectedIncurredLossLDF",
        wrapHeaderText: true,
        autoHeaderHeight: true,
        resizable: true,
        cellRenderer: (params) => {
          if (params.node?.rowPinned) return "";
          if (params.value === null || params.value === undefined) return "";
          return params.value.toFixed(3);
        },
      },
      {
        headerName: "Expected Cumulative Incurred Loss After 1 Year",
        headerTooltip: "Expected Cumulative Incurred Loss After 1 Year",
        field: "ExpectedCumulativeIncurredLossAfter1Year",
        wrapHeaderText: true,
        autoHeaderHeight: true,
        resizable: true,
        cellRenderer: (params) => {
          if (params.value === null || params.value === undefined) return "";
          return new Intl.NumberFormat("en-US").format(params.value);
        },
      },
      {
        headerName: "Expected Incremental Incurred In 1 Year",
        headerTooltip: "Expected Incremental Incurred In 1 Year",
        field: "ExpectedIncrementalIncurredIn1Year",
        wrapHeaderText: true,
        autoHeaderHeight: true,
        resizable: true,
        cellRenderer: (params) => {
          if (params.value === null || params.value === undefined) return "";
          return new Intl.NumberFormat("en-US").format(params.value);
        },
      },
      {
        headerName: "Actual Incremental Incurred In 1 Year",
        headerTooltip: "Actual Incremental Incurred In 1 Year",
        field: "ActualIncrementalIncurredIn1Year",
        wrapHeaderText: true,
        autoHeaderHeight: true,
        resizable: true,
        cellRenderer: (params) => {
          if (params.value === null || params.value === undefined) return "";
          return new Intl.NumberFormat("en-US").format(params.value);
        },
      },
      {
        headerName: "Incurred AvE",
        headerTooltip: "Incurred AvE",
        field: "IncurredAvE",
        wrapHeaderText: true,
        autoHeaderHeight: true,
        resizable: true,
        cellRenderer: (params) => {
          if (params.node?.rowPinned) {
            if (params.value === null || params.value === undefined) return "";
            return new Intl.NumberFormat("en-US").format(params.value);
          }
          if (params.value === null || params.value === undefined) return "-";
          return new Intl.NumberFormat("en-US").format(params.value);
        },
      },
    ];
    setColDefs(columnDefinitions);
  };

  const getPinnedBottomRowData = () => {
    if (!rowData.length) return [];
    const sum = (field) =>
      rowData.reduce((acc, row) => acc + (Number(row[field]) || 0), 0);
    const avESum = rowData.reduce(
      (acc, row) =>
        row["IncurredAvE"] !== null && row["IncurredAvE"] !== undefined
          ? acc + Number(row["IncurredAvE"])
          : acc,
      0
    );
    return [
      {
        AccidentPeriod: "Total",
        PriorCumulativeIncurredLoss: sum("PriorCumulativeIncurredLoss"),
        SelectedIncurredLossLDF: null,
        ExpectedCumulativeIncurredLossAfter1Year: sum(
          "ExpectedCumulativeIncurredLossAfter1Year"
        ),
        ExpectedIncrementalIncurredIn1Year: sum(
          "ExpectedIncrementalIncurredIn1Year"
        ),
        ActualIncrementalIncurredIn1Year: sum(
          "ActualIncrementalIncurredIn1Year"
        ),
        IncurredAvE: avESum,
      },
    ];
  };

  return (
    <div className="incurred-loss-container">
      <GenericAgGrid
        rowData={rowData}
        columnDefs={colDefs}
        pinnedBottomRowData={getPinnedBottomRowData()}
        domLayout="autoHeight"
        defaultColDef={{
          resizable: true,
          sortable: false,
          filter: false,
        }}
        pagination={false}
      />
    </div>
  );
};

export default IncurredLoss;
