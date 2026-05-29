import { useEffect, useRef, useState } from "react";
import GenericAgGrid from "../../../../../components/GenericAgGrid/GenericAgGrid";
import { fetchLocalJsonDynamic } from "../../../../../services/api";
import { Button } from "primereact/button";
import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";
import { InputTextarea } from "primereact/inputtextarea";
import { OverlayPanel } from "primereact/overlaypanel";
import "../UltimateLossRatio/UltimateLossRatio.scss";

const LOSS_RATIO_OPTIONS = [
  { label: "Manual Input", value: "Manual Input" },
  { label: "Apriori Loss Ratio", value: "Apriori Loss Ratio" },
];

// Recalculate the output column when any of these driving fields change.
const RECALC_FIELDS = new Set([
  "ManualInputLossRatio",
  "SelectedAprioriLossRatio",
  "LossRatioSelection",
]);

const UltimateLossRatio = ({ tab, index, level }) => {
  // State to hold row data
  const [rowData, setRowData] = useState([]);
  const [providedTotalRow, setProvidedTotalRow] = useState(null);

  useEffect(() => {
    // if (index === 0) { // Check if the Exposures tab is active
    loadData();
    // }
  }, [index]); // Re-run when index changes

  // Convert any value to a number; returns 0 if conversion fails
  const toNumber = (value) => Number(value) || 0;

  /**
   * Parse ratio values in multiple formats and return as decimal (0-1).
   * Accepts: "65.0%" (string with %), 0.65 (decimal), or 65 (whole percent).
   * Examples: toAprioriRatio("65%") => 0.65, toAprioriRatio(65) => 0.65, toAprioriRatio(0.65) => 0.65
   */
  const toAprioriRatio = (value) => {
    if (value === null || value === undefined) {
      return 0;
    }

    const raw = String(value).trim();
    if (!raw) {
      return 0;
    }

    if (raw.includes("%")) {
      const parsedPercent = Number(raw.replace(/%/g, ""));
      return Number.isFinite(parsedPercent) ? parsedPercent / 100 : 0;
    }

    const parsed = Number(raw);
    if (!Number.isFinite(parsed)) {
      return 0;
    }

    // If value > 1 (e.g., 65), treat as whole percent and divide by 100; otherwise use as-is (0.65)
    return Math.abs(parsed) > 1 ? parsed / 100 : parsed;
  };

  const toNullableNumber = (value) => {
    if (value === null || value === undefined || String(value).trim() === "") {
      return null;
    }

    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  };

  /**
   * Normalize loss ratio selection labels to consistent internal types.
   * Returns: "apriori", "manual", or "" (empty string if no match)
   * Handles case-insensitive matching and removes special characters for robustness.
   */
  const getSelectionType = (selection) => {
    const normalized = String(selection || "")
      .trim()
      .toLowerCase()
      .replace(/[^a-z]/g, "");

    if (normalized.includes("apriori")) {
      return "apriori";
    }

    if (normalized.includes("manualinput")) {
      return "manual";
    }

    return "";
  };

  const getSelectionLabel = (selection) => {
    const selectionType = getSelectionType(selection);

    if (selectionType === "apriori") {
      return "Apriori Loss Ratio";
    }

    if (selectionType === "manual") {
      return "Manual Input";
    }

    return "";
  };

  /**
   * Calculate Ultimate Loss based on the selected loss ratio method.
   * 
   * Two calculation paths:
   * 1. If Loss Ratio - Selection = "Manual Input":
   *    Ultimate Loss = Manual Input - Loss Ratio * Ultimate Premium
   * 
   * 2. If Loss Ratio - Selection = "Apriori Loss Ratio":
   *    Ultimate Loss = Selected Apriori - Loss Ratio * Ultimate Premium
   * 
   * Returns: Whole number (Math.round applied to result for whole-number formatting)
   */
  const calculateUltimateLoss = (row) => {
    const ultimatePremium = toNumber(row.UltimatePremium);
    const selectionType = getSelectionType(row.LossRatioSelection);

    // Apriori path: Ultimate Loss = Premium * Apriori ratio.
    if (selectionType === "apriori") {
      return Math.round(ultimatePremium * toAprioriRatio(row.SelectedAprioriLossRatio));
    }

    // Manual path: Ultimate Loss = Premium * Manual input ratio.
    if (selectionType === "manual") {
      return Math.round(ultimatePremium * toAprioriRatio(row.ManualInputLossRatio));
    }

    // Fallback for unknown/empty selection in incoming data (should rarely occur).
    return Math.round(toNumber(row.UltimateLossBasedOnSelectedLossRatio));
  };

  /**
   * Handle cell value changes in the grid.
   * When any RECALC_FIELDS (ManualInputLossRatio, SelectedAprioriLossRatio, or LossRatioSelection) are edited,
   * automatically recalculate and update the Ultimate Loss derived column.
   * Ignores edits to the totals row (rowPinned) and unrelated columns for efficiency.
   */
  const handleCellValueChanged = (event) => {
    const { data, colDef, node } = event;

    // Ignore total row edits and unrelated column updates.
    if (node?.rowPinned || !RECALC_FIELDS.has(colDef.field)) {
      return;
    }

    // Keep derived column in sync whenever input fields change.
    node.setDataValue(
      "UltimateLossBasedOnSelectedLossRatio",
      calculateUltimateLoss(data)
    );

    refreshPinnedTotals(event.api);
  };

  const numberFormatter = (params) =>
    params.value ? params.value.toLocaleString("en-US") : " ";

  /**
   * Format ratio values as percentage strings for grid display (Manual Input - Loss Ratio column).
   * Handles multiple input formats:
   * - If already contains %: return as-is (e.g., "65.0%" => "65.0%")
   * - If decimal (0-1): multiply by 100 and format (e.g., 0.65 => "65.0%")
   * - If whole percent: return with % appended (e.g., 65 => "65.0%")
   */
  const percentageFormatter = (params) => {
    const value = params?.value;

    if (value === null || value === undefined || String(value).trim() === "") {
      return "";
    }

    const raw = String(value).trim();
    if (raw.includes("%")) {
      return raw;
    }

    const parsed = Number(raw);
    if (!Number.isFinite(parsed)) {
      return "";
    }

    // If value <= 1, assume it's a decimal (0.65); otherwise treat as whole percent (65)
    const percentValue = Math.abs(parsed) <= 1 ? parsed * 100 : parsed;
    return `${percentValue.toFixed(1)}%`;
  };

  const formatPercentageInputValue = (value) => {
    if (value === null || value === undefined || String(value).trim() === "") {
      return "";
    }

    const raw = String(value).trim();
    if (raw.includes("%")) {
      return raw;
    }

    const parsed = Number(raw);
    if (!Number.isFinite(parsed)) {
      return raw;
    }

    const percentValue = Math.abs(parsed) <= 1 ? parsed * 100 : parsed;
    return `${percentValue.toFixed(1)}%`;
  };

  /**
   * Load and initialize data from ultimateLossRatio.json.
   * Separates total row from detail rows and recalculates Ultimate Loss for each detail row.
   * Normalizes the loss ratio selection to ensure consistent dropdown behavior.
   */
  const loadData = async () => {
    try {
      // Fetch data from JSON file
      const data = await fetchLocalJsonDynamic("ultimateLossRatio.json");

      // Separate total row (for pinned bottom display) from detail rows
      const totalRow = data.find(
        (row) => String(row.AccidentPeriod).toLowerCase() === "total"
      );
      const detailRows = data.filter(
        (row) => String(row.AccidentPeriod).toLowerCase() !== "total"
      );

      // Calculate Ultimate Loss for each detail row based on the formula
      const dataWithCalculations = detailRows.map((row) => {
        const normalizedRow = {
          ...row,
          ManualInputLossRatioComment: row.ManualInputLossRatioComment || "",
          // Keep one canonical dropdown value for consistent behavior.
          LossRatioSelection: getSelectionLabel(row.LossRatioSelection),
        };

        return {
          ...normalizedRow,
          UltimateLossBasedOnSelectedLossRatio: calculateUltimateLoss(normalizedRow),
        };
      });

      setProvidedTotalRow(totalRow || null);
      setRowData(dataWithCalculations);
    } catch (err) {
      console.error("Error loading data:", err);
    }
  };

  const CustomLossRatioDropdown = (props) => {
    if (props.node?.rowPinned) {
      return <span>{props.value || ""}</span>;
    }

    const handleChange = (e) => {
      // Update selection first, then immediately refresh derived value.
      props.node.setDataValue("LossRatioSelection", e.value);
      const ultimateLoss = calculateUltimateLoss({
        ...props.data,
        LossRatioSelection: e.value,
      });
      props.node.setDataValue("UltimateLossBasedOnSelectedLossRatio", ultimateLoss);
    };

    return (
      <Dropdown
        value={getSelectionLabel(props.data?.LossRatioSelection)}
        options={LOSS_RATIO_OPTIONS}
        onChange={handleChange}
        placeholder="Select Loss Ratio"
        className="custom-aggrid-dropdown"
      />
    );
  };

  const refreshPinnedTotals = (api) => {
    const latestData = [];

    api.forEachNode((node) => {
      if (!node.rowPinned) {
        latestData.push(node.data);
      }
    });

    api.setGridOption("pinnedBottomRowData", calculateTotals(latestData));
  };

  const ManualInputLossRatioCellRenderer = (props) => {
    if (props.node?.rowPinned) {
      return <span>{percentageFormatter(props)}</span>;
    }

    const [value, setValue] = useState(
      formatPercentageInputValue(props.value)
    );
    const [comment, setComment] = useState(
      props.data?.ManualInputLossRatioComment || ""
    );
    const overlayRef = useRef(null);

    useEffect(() => {
      setValue(
        formatPercentageInputValue(props.value)
      );
      setComment(props.data?.ManualInputLossRatioComment || "");
    }, [props.value, props.data?.ManualInputLossRatioComment]);

    const commitManualRatioValue = (rawValue) => {
      props.node.setDataValue("ManualInputLossRatio", rawValue);

      const rowAfterManualChange = {
        ...props.node.data,
        ManualInputLossRatio: rawValue,
      };

      props.node.setDataValue(
        "UltimateLossBasedOnSelectedLossRatio",
        calculateUltimateLoss(rowAfterManualChange)
      );

      refreshPinnedTotals(props.api);
      setValue(formatPercentageInputValue(rawValue));
    };

    const handleManualRatioChange = (event) => {
      setValue(event.target.value);
    };

    const handleManualRatioBlur = () => {
      commitManualRatioValue(value);
    };

    const handleManualRatioKeyDown = (event) => {
      if (event.key === "Enter") {
        commitManualRatioValue(value);
        event.currentTarget.blur();
      }
    };

    const handleCommentChange = (event) => {
      const nextComment = event.target.value;
      setComment(nextComment);
      props.node.setDataValue("ManualInputLossRatioComment", nextComment);
    };

    return (
      <div className="manual-input-loss-ratio-cell">
        <InputText
          type="text"
          className="p-inputtext-sm manual-input-loss-ratio-input"
          placeholder="Enter loss ratio"
          value={value}
          onChange={handleManualRatioChange}
          onBlur={handleManualRatioBlur}
          onKeyDown={handleManualRatioKeyDown}
        />
        <Button
          icon="pi pi-comment"
          className="manual-input-loss-ratio-comment-btn"
          rounded
          text
          severity="warning"
          title={comment ? "Edit comment" : "Add comment"}
          onClick={(event) => overlayRef.current?.toggle(event)}
        />
        <OverlayPanel
          ref={overlayRef}
          appendTo={document.body}
          showCloseIcon
          ariaCloseLabel="Close comment"
          className="manual-input-loss-ratio-comment-popover"
        >
          <InputTextarea
            value={comment}
            onChange={handleCommentChange}
            placeholder="Enter comment"
            rows={4}
            className="manual-input-loss-ratio-comment-textarea"
          />
        </OverlayPanel>
      </div>
    );
  };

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
      headerName: "Manual Input - Loss Ratio",
      headerTooltip: "Manual Input - Loss ratio",
      field: "ManualInputLossRatio",
      wrapHeaderText: true,
      autoHeaderHeight: true,
      cellClass: "editable-cell",
      resizable: true,
      cellRenderer: ManualInputLossRatioCellRenderer,
    },
    {
      headerName: "Loss Ratio - Selection",
      headerTooltip: "Loss Ratio - Selection",
      field: "LossRatioSelection",
      minWidth: 200,
      wrapHeaderText: true,
      autoHeaderHeight: true,
      cellRenderer: CustomLossRatioDropdown,
      resizable: true,
    },
    {
      headerName: "Ultimate Loss - Based on Selected Loss Ratio",
      headerTooltip: "Ultimate Loss - Based on Selected Loss Ratio",
      field: "UltimateLossBasedOnSelectedLossRatio",
      valueFormatter: numberFormatter,
      wrapHeaderText: true,
      autoHeaderHeight: true,
      resizable: true,
    },
  ];

  const calculateTotals = (data) => {
    if (providedTotalRow) {
      return [
        {
          AccidentPeriod: "Total",
          UltimatePremium: Number(providedTotalRow.UltimatePremium) || 0,
          UltimateLossBasedOnSelectedLossRatio:
            Number(providedTotalRow.UltimateLossBasedOnSelectedLossRatio) || 0,
        },
      ];
    }

    const totals = data.reduce(
      (acc, row) => ({
        UltimatePremium: acc.UltimatePremium + (Number(row.UltimatePremium) || 0),
        UltimateLossBasedOnSelectedLossRatio:
          acc.UltimateLossBasedOnSelectedLossRatio +
          (Number(row.UltimateLossBasedOnSelectedLossRatio) || 0),
      }),
      { UltimatePremium: 0, UltimateLossBasedOnSelectedLossRatio: 0 }
    );

    return [{ AccidentPeriod: "Total", ...totals }];
  };

  return (
    <div className="UltimateLossRatio-component">
      <GenericAgGrid
        rowData={rowData}
        columnDefs={columnDefs}
        pinnedBottomRowData={calculateTotals(rowData)}
        suppressHorizontalScroll={false}
        pagination={false}
        paginationPageSize={10}
        onCellValueChanged={handleCellValueChanged}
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

export default UltimateLossRatio;
