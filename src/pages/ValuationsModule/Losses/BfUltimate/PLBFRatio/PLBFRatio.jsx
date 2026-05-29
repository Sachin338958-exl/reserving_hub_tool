import { useEffect, useState } from "react";
import GenericAgGrid from "../../../../../components/GenericAgGrid/GenericAgGrid";
import { fetchLocalJsonDynamic } from "../../../../../services/api";
import "../PLBFRatio/PLBFRatio.scss";

const PLBFRatio = ({ tab, index, level }) => {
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

  const loadData = async () => {
    try {
      // Fetch from REST API
      const data = await fetchLocalJsonDynamic("plbfRatio.json");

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

  const numberFormatter = (params) => {
    if (params.node?.rowPinned) {
      return params.value ? params.value.toLocaleString("en-US") : " ";
    }
    return params.value ? params.value.toLocaleString("en-US") : " ";
  };

  const columnDefs = [
    {
      headerName: "Accident Period",
      headerTooltip: "Accident Period",
      field: "AccidentPeriod",
      valueFormatter: numberFormatter,
      pinned: "left",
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
      valueFormatter: numberFormatter,
      field: "UltimatePremium",
      wrapHeaderText: true,
      autoHeaderHeight: true,
      resizable: true,
    },
    {
      headerName: "Selected A-priori Loss Ratio",
      headerTooltip: "Selected A-priori Loss Ratio",
      valueFormatter: numberFormatter,
      field: "SelectedAprioriLossRatio",
      wrapHeaderText: true,
      autoHeaderHeight: true,
      resizable: true,
    },
    {
      headerName: "Expected Ultimate Loss-Based in A-priori Loss Ratio",
      headerTooltip: "Expected Ultimate Loss-Based in A-priori Loss Ratio",
      field: "ExpectedUltimateLossBasedInAprioriLossRatio",
      valueFormatter: numberFormatter,
      wrapHeaderText: true,
      autoHeaderHeight: true,
      resizable: true,
    },
    {
      headerName: "Cumulative Paid Loss",
      headerTooltip: "Cumulative Paid Loss",
      valueFormatter: numberFormatter,
      field: "CumulativePaidLoss",
      wrapHeaderText: true,
      autoHeaderHeight: true,
      resizable: true,
    },
    {
      headerName: "Selected Paid Loss CDF",
      headerTooltip: "Selected Paid Loss CDF",
      field: "SelectedPaidLossCDF",
      valueFormatter: numberFormatter,
      wrapHeaderText: true,
      autoHeaderHeight: true,
      resizable: true,
    },
    {
      headerName: "Selected Paid Loss % Developed",
      headerTooltip: "Selected Paid Loss % Developed",
      field: "SelectedPaidLossPercentDeveloped",
      valueFormatter: numberFormatter,
      wrapHeaderText: true,
      autoHeaderHeight: true,
      resizable: true,
    },
    {
      headerName: "Paid Loss BF Ultimate-Based on Loss Ratio",
      headerTooltip: "Paid Loss BF Ultimate-Based on Loss Ratio",
      field: "PaidLossBFUltimateBasedOnLossRatio",
      valueFormatter: numberFormatter,
      wrapHeaderText: true,
      autoHeaderHeight: true,
      resizable: true,
    },
  ];

  // Build pinned total row either from API-provided total or client aggregation.
  const calculateTotals = (data) => {
    if (providedTotalRow) {
      return [
        {
          AccidentPeriod: "Total",
          UltimatePremium: Number(providedTotalRow.UltimatePremium) || 0,
          ExpectedUltimateLossBasedInAprioriLossRatio:
            Number(providedTotalRow.ExpectedUltimateLossBasedInAprioriLossRatio) || 0,
          CumulativePaidLoss: Number(providedTotalRow.CumulativePaidLoss) || 0,
          PaidLossBFUltimateBasedOnLossRatio:
            Number(providedTotalRow.PaidLossBFUltimateBasedOnLossRatio) || 0,
        },
      ];
    }

    let UltimatePremium = 0;
    let ExpectedUltimateLossBasedInAprioriLossRatio = 0;
    let CumulativePaidLoss = 0;
    let PaidLossBFUltimateBasedOnLossRatio = 0;

    data.forEach((row) => {
      UltimatePremium += Number(row.UltimatePremium) || 0;
      ExpectedUltimateLossBasedInAprioriLossRatio +=
        Number(row.ExpectedUltimateLossBasedInAprioriLossRatio) || 0;
      CumulativePaidLoss += Number(row.CumulativePaidLoss) || 0;
      PaidLossBFUltimateBasedOnLossRatio +=
        Number(row.PaidLossBFUltimateBasedOnLossRatio) || 0;
    });

    return [
      {
        AccidentPeriod: "Total", // ✅ text will show
        UltimatePremium,
        ExpectedUltimateLossBasedInAprioriLossRatio,
        CumulativePaidLoss,
        PaidLossBFUltimateBasedOnLossRatio,
      },
    ];
  };

  return (
    <div className="PLBFRatio-component">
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

export default PLBFRatio;
