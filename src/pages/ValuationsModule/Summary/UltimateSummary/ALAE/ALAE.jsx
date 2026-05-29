import { useEffect, useState } from "react";
import { fetchLocalJsonDynamic } from "../../../../../services/api";
import GenericAgGrid from "../../../../../components/GenericAgGrid/GenericAgGrid";
import "./ALAE.scss";



const ALAE = ({ tab, index, level }) => {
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
      headerName: "Selected Ultimate ALAE",
      field: "SelectedUltimateALAE",
      headerTooltip: "Selected Ultimate ALAE",
      resizable: true,
      autoHeaderHeight: true,
      wrapHeaderText: true,
    },
    {
      headerName: "Selected Ultimate ALAE Ratio",
      field: "SelectedUltimateALAERatio",
      headerTooltip: "Selected Ultimate ALAE Ratio",
      resizable: true,
      autoHeaderHeight: true,
      wrapHeaderText: true,
    },
    {
      headerName: "Cumnulative Incurred ALAE",
      field: "CumnulativeIncurredALAE",
      headerTooltip: "Cumnulative Incurred ALAE",
      resizable: true,
      autoHeaderHeight: true,
      wrapHeaderText: true,
    },
    {
      headerName: "Cumnulative Paid ALAE",
      field: "CumnulativePaidALAE",
      headerTooltip: "Cumnulative Paid ALAE",
      resizable: true,
      autoHeaderHeight: true,
      wrapHeaderText: true,
    },
    {
      headerName: "Cumnulative Case ALAE Outstanding IBNR ALAE",
      field: "CumnulativeCaseALAEOutstandingIBNRALAE",
      headerTooltip: "Cumnulative Case ALAE Outstanding IBNR ALAE",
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
      headerName: "Incurred AvE - Ultimate ALAE",
      field: "IncurredAvEUltimateALAE",
      headerTooltip: "Incurred AvE - Ultimate ALAE",
      resizable: true,
      autoHeaderHeight: true,
      wrapHeaderText: true,
    },
    {
      headerName: "Paid AvE - Ultimate ALAE",
      field: "PaidAvEUltimateALAE",
      headerTooltip: "Paid AvE - Ultimate ALAE",
      resizable: true,
      autoHeaderHeight: true,
      wrapHeaderText: true,
    },
    {
        headerName: "Ultimate ALAE Movement",
        field: "UltimateALAEMovement",
        headerTooltip: "Ultimate ALAE Movement",
        resizable: true,
        autoHeaderHeight: true,
        wrapHeaderText: true,
      },
  ];

  const loadData = async () => {
    try {
      // Fetch from REST API
      const data = await fetchLocalJsonDynamic("ALAE.json");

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
    let UltimatePremium  = 0;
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
     <div className="ALAE-component">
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

export default ALAE;
