import { useEffect, useState } from "react";
import { fetchLocalJsonDynamic } from "../../../../services/api";
import GenericAgGrid from "../../../../components/GenericAgGrid/GenericAgGrid";
import "./ReverseRanges.scss";
import Button from "../../../../components/Button/Button";

const ReverseRanges = ({ tab, index, level }) => {
  const [rowData, setRowData] = useState([]);
  const percentileValue ="50%";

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
      return params.value ? params.value.toLocaleString("en-US") : " ";
    }
    return params.value ? params.value.toLocaleString("en-US") : " ";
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
      headerName: "Standard Deviation of Ultimate Losses",
      field: "StandardDeviationOfUltimateLosses",
      headerTooltip: "Standard Deviation of Ultimate Losses",
      resizable: true,
      autoHeaderHeight: true,
      wrapHeaderText: true,
      valueFormatter: numberFormatter,
    },
    {
      headerName: "Low Ultimate Loss & ALAE",
      field: "LowUltimateLossAndALAE",
      headerTooltip: "Low Ultimate Loss & ALAE",
      resizable: true,
      autoHeaderHeight: true,
      wrapHeaderText: true,
    },
    {
      headerName: "Selected Ultimate Loss & ALAE",
      field: "SelectedUltimateLossAndALAE",
      headerTooltip: "Selected Ultimate Loss & ALAE",
      resizable: true,
      autoHeaderHeight: true,
      wrapHeaderText: true,
    },
    {
      headerName: "High Ultimate Loss & ALAE",
      field: "HighUltimateLossAndALAE",
      headerTooltip: "High Ultimate Loss & ALAE",
      resizable: true,
      autoHeaderHeight: true,
      wrapHeaderText: true,
    },
    {
      headerName: "Low Unpaid Loss & ALAE",
      field: "LowUnpaidLossAndALAE",
      headerTooltip: "Low Unpaid Loss & ALAE",
      resizable: true,
      autoHeaderHeight: true,
      wrapHeaderText: true,
    },
    {
      headerName: "Selected Unpaid Loss & ALAE",
      field: "SelectedUnpaidLossAndALAE",
      headerTooltip: "Selected Unpaid Loss & ALAE",
      resizable: true,
      autoHeaderHeight: true,
      wrapHeaderText: true,
    },
    {
      headerName: "High Unpaid Loss & ALAE",
      field: "HighUnpaidLossAndALAE",
      headerTooltip: "High Unpaid Loss & ALAE",
      resizable: true,
      autoHeaderHeight: true,
      wrapHeaderText: true,
    },
  ];

  const loadData = async () => {
    try {
      // Fetch from REST API
      const data = await fetchLocalJsonDynamic("reverseRanges.json");

      // Filter out any row that is already a total (just in case)
      const filteredData = data.filter((row) => row.AccidentPeriod !== "Total");

      setRowData(filteredData);

      // setRowData(data);
    } catch (err) {
      console.error("Error loading data:", err);
    }
  };

  // Example: calculate totals
  const calculateTotals = (data) => {
    let LowUnpaidLossAndALAE = 0;
    let SelectedUnpaidLossAndALAE = 0;
    let HighUnpaidLossAndALAE = 0;
    data.forEach((row) => {
      LowUnpaidLossAndALAE += Number(row.LowUnpaidLossAndALAE) || 0;
      SelectedUnpaidLossAndALAE += Number(row.SelectedUnpaidLossAndALAE) || 0;
      HighUnpaidLossAndALAE += Number(row.HighUnpaidLossAndALAE) || 0;
    });
    return [
      {
        AccidentPeriod: "Total", // ✅ text will show
        LowUnpaidLossAndALAE,
        SelectedUnpaidLossAndALAE,
        HighUnpaidLossAndALAE,
      },
    ];
  };

  return (
    <>
      <div className="SummaryButton">
        <Button label="Percentile"></Button>
        <input text="type" />
      </div>

      <div className="ReverseRanges-component">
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
      <div className="SummaryButton">
        <Button label="Final Range"></Button>
        <input text="text" value={percentileValue}/>
        <input text="text" value={percentileValue}/>
      </div>
      <div className="SummaryButton">
      <Button label="Save & Apply"></Button>
      </div>
    </>
  );
};

export default ReverseRanges;
