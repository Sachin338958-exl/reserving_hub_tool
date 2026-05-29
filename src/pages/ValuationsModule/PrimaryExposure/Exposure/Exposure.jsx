import { useEffect } from 'react';
import { useState } from 'react';
import { get, post,fetchLocalJsonDynamic } from "../../../../services/api";
import GenericAgGrid from "../../../../components/GenericAgGrid/GenericAgGrid";
import "./Exposure.scss";
import { Dropdown } from "primereact/dropdown";
import { API_URLS } from "../../../../constants/api-urls";


const Exposure = ({ tab, index, level }) => {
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

  const normalizeexposureSelection = (rawValue) => {
    // Map backend/user variants to one canonical key used by UI + calculations.
    const normalizedRaw = String(rawValue || "").trim().toLowerCase();

    if (
      normalizedRaw === "annualized exposure" ||
      normalizedRaw === "analyzed exposure" ||
      normalizedRaw === "analysed exposure" ||
      normalizedRaw === "annualized_exposure"
    ) {
      return "annualized_exposure";
    }

    if (
      normalizedRaw === "manual input" ||
      normalizedRaw === "manual input exposure" ||
      normalizedRaw === "manual_input_exposure"
    ) {
      return "manual_input_exposure";
    }

    return "";
  };

  const syncUltimateexposureFromSelection = (rows = []) => {
    // Ensure `ultimate_exposure` always matches the currently selected source field.
    return rows.map((row) => {
      const normalizedSelection = normalizeexposureSelection(row?.ultimate_exposure_selection);
      return {
        ...row,
        ultimate_exposure_selection: normalizedSelection,
        ultimate_exposure: getUltimateexposureBySelection(row, normalizedSelection),
      };
    });
  };

  const getUltimateexposureBySelection = (row, selectionValue) => {
    // Business rule: selection decides which exposure feeds Ultimate exposure.
    const normalizedSelection = normalizeexposureSelection(selectionValue);
    if (normalizedSelection === "manual_input_exposure") {
      return Number(row?.manual_input_exposure) || 0;
    }
    if (normalizedSelection === "annualized_exposure") {
      return Number(row?.annualized_exposure) || 0;
    }
    return Number(row?.ultimate_exposure) || 0;
  };

  const updateexposureExposure = async (updatedRow) => {
    try {
      // Send normalized numeric payload so backend and UI stay in sync.
      const normalizedSelection = normalizeexposureSelection(
        updatedRow?.ultimate_exposure_selection
      );

      const payload = {
        ...updatedRow,
        ultimate_exposure_selection: normalizedSelection,
        manual_input_exposure: Number(updatedRow?.manual_input_exposure) || 0,
        annualized_exposure: Number(updatedRow?.annualized_exposure) || 0,
        ultimate_exposure: getUltimateexposureBySelection(updatedRow, normalizedSelection),
      };

      const response = await post(API_URLS.VALUATION_exposure_EXPOSURE_UPDATE, payload);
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
      console.error("Error updating exposure exposure:", error);
    }
  };

  const CustomDropdown = (props) => {
    // If this is the pinned bottom row (Total), just show the value as text
    if (props.node?.rowPinned) {
      return <span>{props.value || ""}</span>;
    }




    const options = [
      { label: "Annualized exposure", value: "annualized_exposure" },
      { label: "Manual Input", value: "manual_input_exposure" },
    ];

    

    const dropdownValue = normalizeexposureSelection(
      props.data?.ultimate_exposure_selection ?? props.value
    );

    const handleChange = (e) => {
      const selectedValue = e.value;
      const updatedRow = {
        ...(props.node?.data || {}),
        ultimate_exposure_selection: selectedValue,
      };
      // Recompute derived field immediately for responsive UI.
      const nextUltimateexposure = getUltimateexposureBySelection(updatedRow, selectedValue);

      props.node.setDataValue(props.colDef.field, selectedValue);
      props.node.setDataValue("ultimate_exposure", nextUltimateexposure);

      updatedRow.ultimate_exposure = nextUltimateexposure;

      updateexposureExposure(updatedRow);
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
      headerName: "Earned exposure",
      field: "earned_exposure",
      resizable: true,
      autoHeaderHeight: true,
      wrapHeaderText: true,
      valueFormatter: (params) => {
        return new Intl.NumberFormat("en-US").format(params.value);
      },
    },
    {
      headerName: "Selected Exposure CDF",
      field: "selected_exposure_cdf",
      resizable: true,
      autoHeaderHeight: true,
      wrapHeaderText: true,
    },
    {
      headerName: "Annualized Exposure",
      field: "annualized_exposure",
      resizable: true,
      autoHeaderHeight: true,
      wrapHeaderText: true,
      valueFormatter: (params) => {
        return new Intl.NumberFormat("en-US").format(params.value);
      },
    },
    {
      headerName: "Manual Input - Exposure",
      field: "manual_input_exposure",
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
      headerName: "Ultimate Exposure Selection",
      field: "ultimate_exposure_selection",
      minWidth: 210, 
      cellRenderer: CustomDropdown,
      resizable: true,
      autoHeaderHeight: true,
      wrapHeaderText: true,
    },
    {
      headerName: "Ultimate Exposure",
      field: "ultimate_exposure",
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
      const data = await fetchLocalJsonDynamic("exposure.json");
      // const data = await get(API_URLS.VALUATION_exposure_EXPOSURE);

      const filteredData = normalizeExposureRows(data);
      const syncedData = syncUltimateexposureFromSelection(filteredData);

      setRowData(syncedData);

      // Keep only normalized detail rows; totals are computed client-side.

    } catch (err) {
      console.error("Error loading data:", err);
    }
  };

  // Build pinned summary row from current visible detail rows.
  const calculateTotals = (data) => {
    let totalEarnedexposure = 0;
    let Annualizedexposure = 0;
    let totalUltimateexposure = 0;

    data.forEach(row => {
      totalEarnedexposure += Number(row.earned_exposure) || 0;
      Annualizedexposure += Number(row.annualized_exposure) || 0;
      totalUltimateexposure += Number(row.ultimate_exposure) || 0;
    });

    return [
      {
        accident_period: "Total", // ✅ text will show
        earned_exposure: totalEarnedexposure,
        annualized_exposure: Annualizedexposure,
        ultimate_exposure: totalUltimateexposure,
      },
    ];
  };

  const handleCellValueChanged = (params) => {
    const changedField = params.colDef?.field;

    if (!params.node?.rowPinned) {
      const currentRow = params.node.data || {};
      const normalizedSelection = normalizeexposureSelection(
        currentRow.ultimate_exposure_selection
      );

      const shouldSyncUltimateexposure =
        (changedField === "manual_input_exposure" && normalizedSelection === "manual_input_exposure") ||
        (changedField === "annualized_exposure" && normalizedSelection === "annualized_exposure");

      if (shouldSyncUltimateexposure) {
        // If the driving input changed, keep derived Ultimate exposure aligned.
        const nextUltimateexposure = getUltimateexposureBySelection(currentRow, normalizedSelection);
        params.node.setDataValue("ultimate_exposure", nextUltimateexposure);
        currentRow.ultimate_exposure = nextUltimateexposure;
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
    <div className="Exposure-component">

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


export default Exposure;
