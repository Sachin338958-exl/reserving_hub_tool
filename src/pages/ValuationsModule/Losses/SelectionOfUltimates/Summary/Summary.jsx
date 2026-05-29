import { useEffect, useState } from 'react';
import GenericAgGrid from "../../../../../components/GenericAgGrid/GenericAgGrid";
import { fetchLocalJsonDynamic } from "../../../../../services/api";
import "../Summary/Summary.scss";

const Summary = ({ tab, index, level }) => {
  // Detail grid rows. Pinned total row is calculated separately.
   const [rowData, setRowData] = useState([]);
  const [providedTotalRow, setProvidedTotalRow] = useState(null);

   useEffect(() => {
    // if (index === 0) { // Check if the Exposures tab is active
    loadData();
    // }
  }, [index]); // Re-run when index changes

  const handleOnCellClicked = (dataC) => {
  };

  const numberFormatter = (params) => {
    if (params.node?.rowPinned) {
      return params.value ? params.value.toLocaleString("en-US") : " ";
    }
    return params.value ? params.value.toLocaleString("en-US") : " ";
  };

  const ibnrFormatter = (params) => {
    // Display '-' instead of 0/blank when value is not present.
    if (params.value === null || params.value === undefined || params.value === "") {
      return "-";
    }
    return Number(params.value).toLocaleString("en-US");
  };

  const parsePercentValue = (value) => {
    // Accept both numeric values and strings like "72.4%".
    if (value === null || value === undefined || value === "") {
      return null;
    }

    if (typeof value === "number") {
      return Number.isFinite(value) ? value : null;
    }

    const parsed = Number(String(value).replace("%", "").trim());
    return Number.isFinite(parsed) ? parsed : null;
  };

  const loadData = async () => {
    try {
      // Fetch from REST API
      const data = await fetchLocalJsonDynamic("summary.json");

      const totalRow = data.find(
        (row) => String(row.AccidentPeriod).toLowerCase() === "total"
      );
      const detailRows = data.filter(
        (row) => String(row.AccidentPeriod).toLowerCase() !== "total"
      );

      setProvidedTotalRow(totalRow || null);
      setRowData(detailRows);
    } catch (err) {
      console.error("Error loading data:", err);
    }
  };

  useEffect(() => {
  }, []);

  const columnDefs = [
    {
      headerName: "Accident Period",
      headerTooltip: "Accident Period",
      field: "AccidentPeriod",
      pinned: "left",
      valueFormatter: numberFormatter,
      resizable: true,
      wrapHeaderText: true,
      autoHeaderHeight: true,
      cellRenderer: (params) => {
        // If this is the pinned row, show text "Total"
        if (params.node.rowPinned) {
          return "Total";
        }
        return params.value; // else show normal value
      },
    },
    {
      headerName: "Ultimate Premium",
      headerTooltip: "Ultimate Premium",
      field: "UltimatePremium",
      valueFormatter: numberFormatter,
      wrapHeaderText: true,
      autoHeaderHeight: true,
      resizable: true,
    },
    {
      headerName: "Cumulative Incurred Loss",
      headerTooltip: "Cumulative Incurred Loss",
      field: "CumulativeIncurredLoss",
      valueFormatter: numberFormatter,
      wrapHeaderText: true,
      autoHeaderHeight: true,
      resizable: true,
    },
    {
      headerName: "Cumulative Paid Loss",
      headerTooltip: "Cumulative Paid Loss",
      field: "CumulativePaidLoss",
      valueFormatter: numberFormatter,
      wrapHeaderText: true,
      autoHeaderHeight: true,
      resizable: true,
    },
    {
      headerName: "Cumulative Case Outstanding",
      headerTooltip: "Cumulative Case Outstanding",
      field: "CumulativeCaseOutstanding",
      valueFormatter: numberFormatter,
      wrapHeaderText: true,
      autoHeaderHeight: true,
      resizable: true,
    },
    {
      headerName: "Selected Ultimate Loss",
      headerTooltip: "Selected Ultimate Loss",
      field: "SelectedUltimateLoss",
      valueFormatter: numberFormatter,
      wrapHeaderText: true,
      autoHeaderHeight: true,
      resizable: true,
    },
    {
        headerName: "IBNR Loss",
        headerTooltip: "IBNR Loss",
        field: "IBNRLoss",
        valueFormatter: ibnrFormatter,
        wrapHeaderText: true,
        autoHeaderHeight: true,
        resizable: true,
      },
      {
        headerName: "Selected Ulitmate Loss Ratio",
        headerTooltip: "Selected Ulitmate Loss Ratio",
        field: "SelectedUlitmateLossRatio",
        wrapHeaderText: true,
        autoHeaderHeight: true,
        resizable: true,
      },
      {
        headerName: "Prior Selected Ulitmate Loss Ratio",
        headerTooltip: "Prior Selected Ulitmate Loss Ratio",
        field: "PriorSelectedUlitmateLossRatio",
        wrapHeaderText: true,
        autoHeaderHeight: true,
        resizable: true,
      }
  ];

  // Build pinned totals and derived ratio metrics for the summary row.
  const calculateTotals = (data) => {
    if (providedTotalRow) {
      return [
        {
          AccidentPeriod: "Total",
          UltimatePremium: Number(providedTotalRow.UltimatePremium) || 0,
          CumulativeIncurredLoss:
            Number(providedTotalRow.CumulativeIncurredLoss) || 0,
          CumulativePaidLoss: Number(providedTotalRow.CumulativePaidLoss) || 0,
          CumulativeCaseOutstanding:
            Number(providedTotalRow.CumulativeCaseOutstanding) || 0,
          SelectedUltimateLoss:
            Number(providedTotalRow.SelectedUltimateLoss) || 0,
          IBNRLoss: Number(providedTotalRow.IBNRLoss) || 0,
          SelectedUlitmateLossRatio:
            providedTotalRow.SelectedUlitmateLossRatio || "",
          PriorSelectedUlitmateLossRatio:
            providedTotalRow.PriorSelectedUlitmateLossRatio || "",
        },
      ];
    }

    let UltimatePremium = 0;
    let CumulativeIncurredLoss = 0;
    let CumulativePaidLoss = 0;
    let CumulativeCaseOutstanding = 0;
    let SelectedUltimateLoss = 0;
    let IBNRLoss = 0;
    let priorSelectedRatioTotal = 0;
    let priorSelectedRatioCount = 0;

    data.forEach((row) => {
      UltimatePremium += Number(row.UltimatePremium) || 0;
      CumulativeIncurredLoss += Number(row.CumulativeIncurredLoss) || 0;
      CumulativePaidLoss += Number(row.CumulativePaidLoss) || 0;
      CumulativeCaseOutstanding += Number(row.CumulativeCaseOutstanding) || 0;
      SelectedUltimateLoss += Number(row.SelectedUltimateLoss) || 0;
      IBNRLoss += Number(row.IBNRLoss) || 0;

      const priorRatio = parsePercentValue(row.PriorSelectedUlitmateLossRatio);
      if (priorRatio !== null) {
        priorSelectedRatioTotal += priorRatio;
        priorSelectedRatioCount += 1;
      }
    });

    const selectedLossRatioTotal =
      UltimatePremium > 0 ? `${((SelectedUltimateLoss / UltimatePremium) * 100).toFixed(2)}%` : "";

    // Prior-selected ratio is represented as average of provided row percentages.
    const priorSelectedLossRatioTotal =
      priorSelectedRatioCount > 0
        ? `${(priorSelectedRatioTotal / priorSelectedRatioCount).toFixed(2)}%`
        : "";

    return [
      {
        AccidentPeriod: "Total", //text will show
        UltimatePremium,
        CumulativeIncurredLoss,
        CumulativePaidLoss,
        CumulativeCaseOutstanding,
        SelectedUltimateLoss,
        IBNRLoss,
        SelectedUlitmateLossRatio: selectedLossRatioTotal,
        PriorSelectedUlitmateLossRatio: priorSelectedLossRatioTotal

      },
    ];
  };

  return (
    <div className="Summary-component">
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
  )
}


export default Summary;
