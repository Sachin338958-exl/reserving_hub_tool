import { useEffect, useState } from "react";
import { fetchLocalJsonDynamic } from "../../../../../services/api";
import GenericAgGrid from "../../../../../components/GenericAgGrid/GenericAgGrid";
import "./Counts.scss";



const Counts = ({ tab, index, level }) => {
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
      headerName: "Accident Period",
      field: "AccidentPeriod",
      headerTooltip: "Accident Period",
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
      headerName: "Ultimate Premium",
      field: "UltimatePremium",
      headerTooltip: "Ultimate Premium",
      resizable: true,
      autoHeaderHeight: true,
      wrapHeaderText: true,
      valueFormatter: numberFormatter,
    },
    {
      headerName: "Ultimate Exposure",
      field: "UltimateExposure",
      headerTooltip: "Ultimate Exposure",
      resizable: true,
      autoHeaderHeight: true,
      wrapHeaderText: true,    },
    {
      headerName: "Selected Ultimate Counts",
      field: "SelectedUltimateCounts",
      headerTooltip: "Selected Ultimate Counts",
      resizable: true,
      autoHeaderHeight: true,
      wrapHeaderText: true,
    },
    {
      headerName: "Selected Ultimate Frequency",
      field: "SelectedUltimateFrequency",
      headerTooltip: "Selected Ultimate Frequency",
      resizable: true,
      autoHeaderHeight: true,
      wrapHeaderText: true,
    },
    {
      headerName: "Cumnulative Reported Counts",
      field: "CumnulativeReportedCounts",
      headerTooltip: "Cumnulative Reported Counts",
      resizable: true,
      autoHeaderHeight: true,
      wrapHeaderText: true,
    },
    {
      headerName: "Cumnulative Settled Counts",
      field: "CumnulativeSettledCounts",
      headerTooltip: "Cumnulative Settled Counts",
      resizable: true,
      autoHeaderHeight: true,
      wrapHeaderText: true,
    },
    {
      headerName: "Cumnulative Open Counts",
      field: "CumnulativeOpenCounts",
      headerTooltip: "Cumnulative Open Counts",
      resizable: true,
      autoHeaderHeight: true,
      wrapHeaderText: true,
    },
    {
      headerName: "IBNR Counts",
      field: "IBNRCounts",
      headerTooltip: "IBNR Counts",
      resizable: true,
      autoHeaderHeight: true,
      wrapHeaderText: true,
    },
    {
      headerName: "Reported AvE - Ultimate Counts",
      field: "ReportedAvEUltimateCounts",
      headerTooltip: "Reported AvE - Ultimate Counts",
      resizable: true,
      autoHeaderHeight: true,
      wrapHeaderText: true,
    },
    {
      headerName: "Settled AvE - Ultimate Counts",
      field: "SettledAvEUltimateCounts",
      headerTooltip: "Settled AvE - Ultimate Counts",
      resizable: true,
      autoHeaderHeight: true,
      wrapHeaderText: true,
    },
    {
        headerName: "Ultimate Counts Movement",
        field: "UltimateCountsMovement",
        headerTooltip: "Ultimate Counts Movement",
        resizable: true,
        autoHeaderHeight: true,
        wrapHeaderText: true,
      },
  ];

  const loadData = async () => {
    try {
      // Fetch from REST API
      const data = await fetchLocalJsonDynamic("counts.json");

      // Filter out any row that is already a total (just in case)
      const filteredData = data.filter(
        (row) => row.AccidentPeriod !== "Total"
      );

      setRowData(filteredData);

      // setRowData(data);
    } catch (err) {
      console.error("Error loading data:", err);
    }
  };

  // Example: calculate totals
  const calculateTotals = (data) => {
    let UltimatePremium = 0;
    data.forEach((row) => {
      UltimatePremium += Number(row.UltimatePremium) || 0;
    });
    return [
      {
        AccidentPeriod: "Total", // ✅ text will show
        UltimatePremium,
      },
    ];
  };

  return (
    <>
     <div className="Counts-component">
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

export default Counts;
