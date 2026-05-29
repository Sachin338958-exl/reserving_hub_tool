import { useEffect } from 'react';
import { useState } from 'react';
import { get, post,fetchLocalJsonDynamic } from "../../../../services/api";
import GenericAgGrid from "../../../../components/GenericAgGrid/GenericAgGrid";
import "./Premium.scss";
import { Dropdown } from "primereact/dropdown";
import { API_URLS } from "../../../../constants/api-urls";


const Premium = ({ tab, index, level }) => {
  // Grid source rows (detail rows only, total row is computed separately).
  const [rowData, setRowData] = useState([]);



  useEffect(() => {
    // if (index === 0) { // Check if the Exposures tab is active
    loadData();
    // }
  }, [index]); // Re-run when index changes

  const handleOnCellClicked = (dataC) => {

  };

  const normalizeExposureRows = (data) => {
    // API shape can be an array or wrapped in { data: [...] }.
    const exposureRows = Array.isArray(data)
      ? data
      : Array.isArray(data?.data)
        ? data.data
        : [];

    return exposureRows.filter(
      (row) => String(row?.accident_period || "").trim().toLowerCase() !== "total"
    );
  };

  const normalizePremiumSelection = (rawValue) => {
    // Map backend/user variants to one canonical key used by UI + calculations.
    const normalizedRaw = String(rawValue || "").trim().toLowerCase();

    if (
      normalizedRaw === "annualized premium" ||
      normalizedRaw === "analyzed premium" ||
      normalizedRaw === "analysed premium" ||
      normalizedRaw === "annualized_premium"
    ) {
      return "annualized_premium";
    }

    if (
      normalizedRaw === "manual input" ||
      normalizedRaw === "manual input premium" ||
      normalizedRaw === "manual_input_premium"
    ) {
      return "manual_input_premium";
    }

    return "";
  };

  const syncUltimatePremiumFromSelection = (rows = []) => {
    // Ensure `ultimate_premium` always matches the currently selected source field.
    return rows.map((row) => {
      const normalizedSelection = normalizePremiumSelection(row?.ultimate_premium_selection);
      return {
        ...row,
        ultimate_premium_selection: normalizedSelection,
        ultimate_premium: getUltimatePremiumBySelection(row, normalizedSelection),
      };
    });
  };

  const getUltimatePremiumBySelection = (row, selectionValue) => {
    // Business rule: selection decides which premium feeds Ultimate Premium.
    const normalizedSelection = normalizePremiumSelection(selectionValue);
    if (normalizedSelection === "manual_input_premium") {
      return Number(row?.manual_input_premium) || 0;
    }
    if (normalizedSelection === "annualized_premium") {
      return Number(row?.annualized_premium) || 0;
    }
    return Number(row?.ultimate_premium) || 0;
  };

  const updatePremiumExposure = async (updatedRow) => {
    try {
      // Send normalized numeric payload so backend and UI stay in sync.
      const normalizedSelection = normalizePremiumSelection(
        updatedRow?.ultimate_premium_selection
      );

      const payload = {
        ...updatedRow,
        ultimate_premium_selection: normalizedSelection,
        manual_input_premium: Number(updatedRow?.manual_input_premium) || 0,
        annualized_premium: Number(updatedRow?.annualized_premium) || 0,
        ultimate_premium: getUltimatePremiumBySelection(updatedRow, normalizedSelection),
      };

      const response = await post(API_URLS.VALUATION_PREMIUM_EXPOSURE_UPDATE, payload);
      const returnedRow = response?.data && !Array.isArray(response.data)
        ? response.data
        : null;
      const updatedRows = normalizeExposureRows(response);

      if (updatedRows.length > 0) {
        // Preferred path: backend returns refreshed list.
        setRowData(updatedRows);
      } else if (returnedRow) {
        // Fallback: backend returns only updated row.
        setRowData((prevRows) =>
          prevRows.map((row) =>
            row.accident_period === returnedRow.accident_period
              ? { ...row, ...returnedRow }
              : row
          )
        );
      } else {
        // Last fallback: optimistic local merge with submitted payload.
        setRowData((prevRows) =>
          prevRows.map((row) =>
            row.accident_period === payload.accident_period
              ? { ...row, ...payload }
              : row
          )
        );
      }
    } catch (error) {
      console.error("Error updating premium exposure:", error);
    }
  };

  const CustomDropdown = (props) => {
    // If this is the pinned bottom row (Total), just show the value as text
    if (props.node?.rowPinned) {
      return <span>{props.value || ""}</span>;
    }




    const options = [
      { label: "Annualized Premium", value: "annualized_premium" },
      { label: "Manual Input", value: "manual_input_premium" },
    ];

    

    const dropdownValue = normalizePremiumSelection(
      props.data?.ultimate_premium_selection ?? props.value
    );

    const handleChange = (e) => {
      const selectedValue = e.value;
      const updatedRow = {
        ...(props.node?.data || {}),
        ultimate_premium_selection: selectedValue,
      };
      // Recompute derived field immediately for responsive UI.
      const nextUltimatePremium = getUltimatePremiumBySelection(updatedRow, selectedValue);

      props.node.setDataValue(props.colDef.field, selectedValue);
      props.node.setDataValue("ultimate_premium", nextUltimatePremium);

      updatedRow.ultimate_premium = nextUltimatePremium;

      updatePremiumExposure(updatedRow);
    };

    return (
      <Dropdown
        value={dropdownValue}
        options={options}
        onChange={handleChange}
        placeholder="Select Loss Ratio"
        className="custom-aggrid-dropdown"
        checkmark={true} highlightOnSelect={true}
      />
    );
  };


  const columnDefs = [
    {
      headerName: "Accident Period",
      field: "accident_period",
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
      headerName: "Earned Premium",
      field: "earned_premium",
      resizable: true,
      autoHeaderHeight: true,
      wrapHeaderText: true,
      valueFormatter: (params) => {
        return new Intl.NumberFormat("en-US").format(params.value);
      },
    },
    {
      headerName: "Selected Premium CDF",
      field: "selected_premium_cdf",
      resizable: true,
      autoHeaderHeight: true,
      wrapHeaderText: true,
    },
    {
      headerName: "Annualized Premium",
      field: "annualized_premium",
      resizable: true,
      autoHeaderHeight: true,
      wrapHeaderText: true,
      valueFormatter: (params) => {
        return new Intl.NumberFormat("en-US").format(params.value);
      },
    },
    {
      headerName: "Manual Input - Premium",
      field: "manual_input_premium",
      resizable: true,
      autoHeaderHeight: true,
      wrapHeaderText: true,
      singleClickEdit: true,         // start edit on single click
      cellClass: 'editable-cell',
      editable: (params) => !params.node.rowPinned, // totals row not editable
      cellEditor: 'agTextCellEditor',
      valueParser: (params) => {
        if (!params.newValue) return 0;
        return Number(params.newValue.toString().replace(/,/g, '')) || 0;
      },
      valueFormatter: (params) => {
        if (params.value === null || params.value === undefined) return "";
        return new Intl.NumberFormat("en-US").format(params.value);
      }
    },
    {
      headerName: "Ultimate Premium Selection",
      field: "ultimate_premium_selection",
      minWidth: 210, 
      cellRenderer: CustomDropdown,
      resizable: true,
      autoHeaderHeight: true,
      wrapHeaderText: true,
    },
    {
      headerName: "Ultimate Premium",
      field: "ultimate_premium",
      resizable: true,
      autoHeaderHeight: true,
      wrapHeaderText: true,
      valueFormatter: (params) => {
        return new Intl.NumberFormat("en-US").format(params.value);
      },
    }
  ];

  const loadData = async () => {
    try {
      // Fetch from REST API
      const data = await fetchLocalJsonDynamic("premiumExposure.json");
      // const data = await get(API_URLS.VALUATION_PREMIUM_EXPOSURE);

      const filteredData = normalizeExposureRows(data);
      const syncedData = syncUltimatePremiumFromSelection(filteredData);

      setRowData(syncedData);

      // Keep only normalized detail rows; totals are computed client-side.

    } catch (err) {
      console.error("Error loading data:", err);
    }
  };

  // Build pinned summary row from current visible detail rows.
  const calculateTotals = (data) => {
    let totalEarnedPremium = 0;
    let AnnualizedPremium = 0;
    let totalUltimatePremium = 0;

    data.forEach(row => {
      totalEarnedPremium += Number(row.earned_premium) || 0;
      AnnualizedPremium += Number(row.annualized_premium) || 0;
      totalUltimatePremium += Number(row.ultimate_premium) || 0;
    });

    return [
      {
        accident_period: "Total", // ✅ text will show
        earned_premium: totalEarnedPremium,
        annualized_premium: AnnualizedPremium,
        ultimate_premium: totalUltimatePremium,
      },
    ];
  };

  const handleCellValueChanged = (params) => {
    const changedField = params.colDef?.field;

    if (!params.node?.rowPinned) {
      const currentRow = params.node.data || {};
      const normalizedSelection = normalizePremiumSelection(
        currentRow.ultimate_premium_selection
      );

      const shouldSyncUltimatePremium =
        (changedField === "manual_input_premium" && normalizedSelection === "manual_input_premium") ||
        (changedField === "annualized_premium" && normalizedSelection === "annualized_premium");

      if (shouldSyncUltimatePremium) {
        // If the driving input changed, keep derived Ultimate Premium aligned.
        const nextUltimatePremium = getUltimatePremiumBySelection(currentRow, normalizedSelection);
        params.node.setDataValue("ultimate_premium", nextUltimatePremium);
        currentRow.ultimate_premium = nextUltimatePremium;
      }
    }

    const updatedData = [];

    params.api.forEachNode((node) => {
      if (!node.rowPinned) {
        updatedData.push(node.data);
      }
    });

    // Rehydrate state from grid after edits so pinned totals recompute.
    setRowData(updatedData);
  };


  return (
    <div className="Premium-component">

      <GenericAgGrid
        rowData={rowData}
        columnDefs={columnDefs}
        pinnedBottomRowData={calculateTotals(rowData)}
        onCellValueChanged={handleCellValueChanged} // ✅ add this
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
        // ✅ Key property
        stopEditingWhenCellsLoseFocus={true}
      />

    </div>
  );
};


export default Premium;
