import { useEffect, useState } from 'react';
import GenericAgGrid from "../../../../../components/GenericAgGrid/GenericAgGrid";
import { fetchLocalJsonDynamic } from "../../../../../services/api";
import "../ILBFRatio/ILBFRatio.scss";

const ILBFRatio = ({ tab, index, level }) => {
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

  const loadData = async () => {
    try {
      // Fetch from REST API
      const data = await fetchLocalJsonDynamic("ilbfRatio.json");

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
      headerName: "Selected A-priori Loss Ratio",
      headerTooltip: "Selected A-priori Loss Ratio",
      field: "SelectedAprioriLossRatio",
      valueFormatter: numberFormatter,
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
      headerName: "Cumulative Incurred Loss",
      headerTooltip: "Cumulative Incurred Loss",
      field: "CumulativeIncurredLoss",
      valueFormatter: numberFormatter,
      wrapHeaderText: true,
      autoHeaderHeight: true,
      resizable: true,
    },
    {
      headerName: "Selected Incurred Loss CDF",
      headerTooltip: "Selected Incurred Loss CDF",
      field: "SelectedIncurredLossCDF",
      valueFormatter: numberFormatter,
      wrapHeaderText: true,
      autoHeaderHeight: true,
      resizable: true,
    },
    {
      headerName: "Selected Incurred Loss % Developed",
      headerTooltip: "Selected Incurred Loss % Developed",
      field: "SelectedIncurredLossPercentDeveloped",
      valueFormatter: numberFormatter,
      wrapHeaderText: true,
      autoHeaderHeight: true,
      resizable: true,
    },
    {
      headerName: "Incurred Loss BF Ultimate-Based on Loss Ratio",
      headerTooltip: "Incurred Loss BF Ultimate-Based on Loss Ratio",
      field: "IncurredLossBFUltimateBasedOnLossRatio",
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
          CumulativeIncurredLoss:
            Number(providedTotalRow.CumulativeIncurredLoss) || 0,
          IncurredLossBFUltimateBasedOnLossRatio:
            Number(providedTotalRow.IncurredLossBFUltimateBasedOnLossRatio) || 0,
        },
      ];
    }

    let UltimatePremium = 0;
    let ExpectedUltimateLossBasedInAprioriLossRatio = 0;
    let CumulativeIncurredLoss = 0;
    let IncurredLossBFUltimateBasedOnLossRatio = 0;

    data.forEach((row) => {
      UltimatePremium += Number(row.UltimatePremium) || 0;
      ExpectedUltimateLossBasedInAprioriLossRatio += Number(row.ExpectedUltimateLossBasedInAprioriLossRatio) || 0;
      CumulativeIncurredLoss += Number(row.CumulativeIncurredLoss) || 0;
      IncurredLossBFUltimateBasedOnLossRatio +=
        Number(row.IncurredLossBFUltimateBasedOnLossRatio) || 0;
    });

    return [
      {
        AccidentPeriod: "Total", // ✅ text will show
        UltimatePremium,
        ExpectedUltimateLossBasedInAprioriLossRatio,
        CumulativeIncurredLoss,
        IncurredLossBFUltimateBasedOnLossRatio,
      },
    ];
  };

  return (
    <div className="ILBFRatio-component">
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


export default ILBFRatio;
