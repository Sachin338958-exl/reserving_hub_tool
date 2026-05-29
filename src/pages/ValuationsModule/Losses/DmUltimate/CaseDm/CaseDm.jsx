import { useEffect } from "react";
import { useState } from "react";
import GenericAgGrid from "../../../../../components/GenericAgGrid/GenericAgGrid";
import { fetchLocalJsonDynamic } from "../../../../../services/api";
import "./CaseDm.scss";

const CaseDm = ({ tab, index, level }) => {
  // Detail grid rows. Pinned total row is calculated separately.
  const [rowData, setRowData] = useState([]);

  useEffect(() => {
    // if (index === 0) { // Check if the Exposures tab is active
    loadData();
    // }
  }, [index]); // Re-run when index changes

  const handleOnCellClicked = (dataC) => {
  };

  const loadData = async () => {
    try {
      // Load local/mock DM dataset for case-outstanding workflow.
      const data = await fetchLocalJsonDynamic("caseDm.json");

      setRowData(data);
    } catch (err) {
      console.error("Error loading data:", err);
    }
  };

  const columnDefs = [
    {
      headerName: "Accident Period",
      field: "AccidentPeriod",
      pinned: "left",
      resizable: true,
      wrapHeaderText: true,
      autoHeaderHeight: true,
      cellRenderer: (params) => {
        if (params.node.rowPinned) return "Total";
        return params.value;
      },
    },
    {
      headerName: "Cumulative Incurred Loss",
      field: "CumulativeIncurredLoss",
      resizable: true,
      wrapHeaderText: true,
      autoHeaderHeight: true,
       valueFormatter: (params) => {
        return new Intl.NumberFormat("en-US").format(params.value);
      },
    },
    {
      headerName: "Cumulative Paid Loss",
      field: "CumulativePaidLoss",
      resizable: true,
      wrapHeaderText: true,
      autoHeaderHeight: true,
       valueFormatter: (params) => {
        return new Intl.NumberFormat("en-US").format(params.value);
      },
    },
    {
      headerName: "Cumulative Case Outstanding",
      field: "CumulativeCaseOutstanding",
      resizable: true,
      wrapHeaderText: true,
      autoHeaderHeight: true,
       valueFormatter: (params) => {
        return new Intl.NumberFormat("en-US").format(params.value);
      },
    },
    {
      headerName: "Selected Incurred Loss CDF",
      field: "SelectedIncurredLossCDF",
      resizable: true,
      wrapHeaderText: true,
      autoHeaderHeight: true,
    },
    {
      headerName: "Selected Paid Loss CDF",
      field: "SelectedPaidLossCDF",
      resizable: true,
      wrapHeaderText: true,
      autoHeaderHeight: true,
    },
    {
      headerName: "Selected Case Outstanding CDF",
      field: "SelectedCaseOutstandingCDF",
      resizable: true,
      wrapHeaderText: true,
      autoHeaderHeight: true,
    },
    {
      headerName: "Case Outstanding DM Ultimate",
      field: "CaseOutstandingDMUltimate",
      resizable: true,
      wrapHeaderText: true,
      autoHeaderHeight: true,
       valueFormatter: (params) => {
        return new Intl.NumberFormat("en-US").format(params.value);
      },
    },
  ];

  // Build pinned summary row from current detail rows.
  const calculateTotals = (data) => {
    let CumulativeIncurredLoss = 0;
    let CumulativePaidLoss = 0;
    let CumulativeCaseOutstanding = 0;
    let SelectedIncurredLossCDF = 0;
    let SelectedPaidLossCDF = 0;
    let SelectedCaseOutstandingCDF = 0;
    let CaseOutstandingDMUltimate = 0;

    data.forEach((row) => {
      CumulativeIncurredLoss += Number(row.CumulativeIncurredLoss) || 0;
      CumulativePaidLoss += Number(row.CumulativePaidLoss) || 0;
      CumulativeCaseOutstanding += Number(row.CumulativeCaseOutstanding) || 0;
      SelectedIncurredLossCDF += Number(row.SelectedIncurredLossCDF) || 0;
      SelectedPaidLossCDF += Number(row.SelectedPaidLossCDF) || 0;
      SelectedCaseOutstandingCDF += Number(row.SelectedCaseOutstandingCDF) || 0;
      CaseOutstandingDMUltimate += Number(row.CaseOutstandingDMUltimate) || 0;
    });

    return [
      {
        AccidentPeriod: "Total", // ✅ text will show
        CumulativeIncurredLoss,
        CumulativePaidLoss,
        CumulativeCaseOutstanding,
        // SelectedIncurredLossCDF,
        // SelectedPaidLossCDF,
        // SelectedCaseOutstandingCDF,
        CaseOutstandingDMUltimate,
      },
    ];
  };

  return (
    <div className="CaseDm-component">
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

export default CaseDm;
