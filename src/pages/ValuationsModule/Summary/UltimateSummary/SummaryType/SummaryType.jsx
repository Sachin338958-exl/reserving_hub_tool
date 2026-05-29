import { useEffect, useState } from "react";
import { fetchLocalJsonDynamic } from "../../../../../services/api";
import GenericAgGrid from "../../../../../components/GenericAgGrid/GenericAgGrid";
import "./SummaryType.scss";



const SummaryType = ({ tab, index, level }) => {
  const [rowData, setRowData] = useState([]);

  useEffect(() => {
  }, []);

  useEffect(() => {
    // if (index === 0) { // Check if the Exposures tab is active
    loadData();
    // }
  }, [index]); // Re-run when index changes

  const handleOnCellClicked = (dataC) => {
  };

  const numberFormatter = (params) => {
    if (params.node?.rowPinned) {
      return params.value ? params.value.toLocaleString("en-US") : "0";
    }
    return params.value ? params.value.toLocaleString("en-US") : "0";
  };

  const columnDefs = [
    {
      headerName: "Ultimate Premium",
      field: "UltimatePremium",
      headerTooltip: "Ultimate Premium",
      autoHeaderHeight: true,
      wrapHeaderText: true,
      resizable: true,
      pinned: "left",
      // cellRenderer: CustomDropdown
      cellRenderer: (params) => {
        // If this is the pinned row, show text "Total"
        if (params.node.rowPinned) {
          return "Total";
        }
        return params.value; // else show normal value
      },
    },
    {
      headerName: "Ultimate Exposure",
      field: "UltimateExposure",
      headerTooltip: "Ultimate Exposure",
      resizable: true,
      autoHeaderHeight: true,
      wrapHeaderText: true,
      valueFormatter: numberFormatter,
    },
    {
      headerName: "Selected Ultimate Loss",
      field: "SelectedUltimateLoss",
      headerTooltip: "Selected Ultimate Loss",
      resizable: true,
      autoHeaderHeight: true,
      wrapHeaderText: true,    },
    {
      headerName: "Selected Ultimate Loss Ratio",
      field: "SelectedUltimateLossRatio",
      headerTooltip: "Selected Ultimate Loss Ratio",
      resizable: true,
      autoHeaderHeight: true,
      wrapHeaderText: true,
    },
    {
      headerName: "Cumnulative Incurred Loss",
      field: "CumnulativeIncurredLoss",
      headerTooltip: "Cumnulative Incurred Loss",
      resizable: true,
      autoHeaderHeight: true,
      wrapHeaderText: true,
    },
    {
      headerName: "Cumnulative Paid Loss",
      field: "CumnulativePaidLoss",
      headerTooltip: "Cumnulative Paid Loss",
      resizable: true,
      autoHeaderHeight: true,
      wrapHeaderText: true,
    },
    {
      headerName: "Cumnulative Case Outstanding",
      field: "CumnulativeCaseOutstanding",
      headerTooltip: "Cumnulative Case Outstanding",
      resizable: true,
      autoHeaderHeight: true,
      wrapHeaderText: true,
    },
    {
      headerName: "IBNR Loss",
      field: "IBNRLoss",
      headerTooltip: "IBNR Loss",
      resizable: true,
      autoHeaderHeight: true,
      wrapHeaderText: true,
    },
    {
      headerName: "Incurred AvE - Ultimate Loss",
      field: "IncurredAvEUltimateLoss",
      headerTooltip: "Incurred AvE - Ultimate Loss",
      resizable: true,
      autoHeaderHeight: true,
      wrapHeaderText: true,
    },
    {
      headerName: "Paid AvE - Ultimate Loss",
      field: "PaidAvEUltimateLoss",
      headerTooltip: "Paid AvE - Ultimate Loss",
      resizable: true,
      autoHeaderHeight: true,
      wrapHeaderText: true,
    },
    {
      headerName: "Ultimate Loss Movement",
      field: "UltimateLossMovement",
      headerTooltip: "Ultimate Loss Movement",
      resizable: true,
      autoHeaderHeight: true,
      wrapHeaderText: true,
    },
  ];

  const loadData = async () => {
    try {
      // Fetch from REST API
      const data = await fetchLocalJsonDynamic("summaryType.json");

      // Filter out any row that is already a total (just in case)
      const filteredData = data.filter(
        (row) => row.UltimatePremium !== "Total"
      );

      setRowData(filteredData);

      // setRowData(data);
    } catch (err) {
      console.error("Error loading data:", err);
    }
  };

  // Example: calculate totals
  const calculateTotals = (data) => {
    let UltimateExposure = 0;
    data.forEach((row) => {
      UltimateExposure += Number(row.UltimateExposure) || 0;
    });
    return [
      {
        UltimatePremium: "Total", // ✅ text will show
        UltimateExposure,
      },
    ];
  };

  return (
    <>
     <div className="SummaryType-component">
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
      
    </>
  );
};

export default SummaryType;
