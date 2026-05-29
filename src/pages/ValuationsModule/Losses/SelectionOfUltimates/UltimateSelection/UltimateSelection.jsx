import { useEffect, useRef, useState } from 'react';
import GenericAgGrid from "../../../../../components/GenericAgGrid/GenericAgGrid";
import { fetchLocalJsonDynamic } from "../../../../../services/api";
import "../UltimateSelection/UltimateSelection.scss";
import { Dropdown } from "primereact/dropdown";
import { Button } from 'primereact/button';
import { InputText } from "primereact/inputtext";
import { InputTextarea } from "primereact/inputtextarea";
import { OverlayPanel } from "primereact/overlaypanel";
import PaidDmCellRenderer from "./PaidDmCellRenderer";

const UltimateSelection = ({ tab, index, level, setActivePath }) => {
  // Detail grid rows. Pinned total row is calculated separately.
  const [rowData, setRowData] = useState([]);
  const [providedTotalRow, setProvidedTotalRow] = useState(null);

  useEffect(() => {
    // if (index === 0) { // Check if the Exposures tab is active
    loadData();
    // }
  }, [index]); // Re-run when index changes

  const handleOnCellClicked = (dataC) => {};

  const ultimateLossSelectionOptions = [
    { label: "Paid Loss DM Ultimate", value: "Paid Loss DM Ultimate" },
    { label: "Incurred Loss DM Ultimate", value: "Incurred Loss DM Ultimate" },
    {
      label: "Case Outstanding DM Ultimate",
      value: "Case Outstanding DM Ultimate",
    },
    {
      label: "Incurred Loss BF Ultimate - Based on Loss Ratio",
      value: "Incurred Loss BF Ultimate - Based on Loss Ratio",
    },
    {
      label: "Paid Loss BF Ultimate - Based on Loss Ratio",
      value: "Paid Loss BF Ultimate - Based on Loss Ratio",
    },
    {
      label: "Ultimate Loss - Based on Selected Loss Ratio",
      value: "Ultimate Loss - Based on Selected Loss Ratio",
    },
    {
      label: "Manual Selected - Selected Ultimate Loss",
      value: "Manual Selected - Selected Ultimate Loss",
    },
    {
      label: "Prior Selected Ultimate Loss",
      value: "Prior Selected Ultimate Loss",
    },
  ];

  const navigateToPaidDM = () => {
    setActivePath({
      level0: "Losses",
      level1: "DM Ultimate",
      level2: "Paid DM",
    });
  };

  // Backward-compatible aliases from legacy dataset labels.
  const selectionAliases = {
    "Paid DM": "Paid Loss DM Ultimate",
    "Incurred DM": "Incurred Loss DM Ultimate",
    "Case Outstanding DM": "Case Outstanding DM Ultimate",
    "Incurred BF": "Incurred Loss BF Ultimate - Based on Loss Ratio",
    "Paid BF": "Paid Loss BF Ultimate - Based on Loss Ratio",
    "Selected Loss Ratio": "Ultimate Loss - Based on Selected Loss Ratio",
    "Manual Selected": "Manual Selected - Selected Ultimate Loss",
    "Prior Selected": "Prior Selected Ultimate Loss",
  };

  const selectionToFieldMap = {
    "Paid Loss DM Ultimate": "PaidLossDMUltimate",
    "Incurred Loss DM Ultimate": "IncurredLossDMUltimate",
    "Case Outstanding DM Ultimate": "CaseOutstandingDMUltimate",
    "Incurred Loss BF Ultimate - Based on Loss Ratio":
      "IncurredLossBFUltimateBasedOnLossRatio",
    "Paid Loss BF Ultimate - Based on Loss Ratio":
      "PaidLossBFUltimateBasedOnLossRatio",
    "Ultimate Loss - Based on Selected Loss Ratio":
      "UltimateLossBasedOnSelectedLossRatio",
    "Manual Selected - Selected Ultimate Loss": "ManualSelectedUltimateLoss",
    "Prior Selected Ultimate Loss": "PriorSelectedUltimateLoss",
  };

  const normalizeUltimateLossSelection = (selection) => {
    // Normalize any alias to the canonical option label used by the dropdown.
    if (!selection) return "";
    return selectionAliases[selection] || selection;
  };

  const toNumberValue = (value) => {
    if (value === null || value === undefined || String(value).trim() === "") {
      return 0;
    }

    return Number(String(value).replace(/,/g, "")) || 0;
  };

  const calculateSelectedUltimateLoss = (row) => {
    // Map selected source to its corresponding row field.
    const normalizedSelection = normalizeUltimateLossSelection(
      row?.UltimateLossSelection,
    );

    const selectedField = selectionToFieldMap[normalizedSelection];

    // Fallback keeps existing selected value when selection is missing/unknown.
    if (!selectedField) {
      return toNumberValue(row?.SelectedUltimateLoss);
    }

    return toNumberValue(row?.[selectedField]);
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
      const data = await fetchLocalJsonDynamic("ultimateSelection.json");

      const hydratedData = (data || []).map((row) => ({
        ...row,
        ManualSelectedUltimateLoss: toNumberValue(row.ManualSelectedUltimateLoss),
        ManualSelectedUltimateLossComment:
          row.ManualSelectedUltimateLossComment || "",
        UltimateLossSelection: normalizeUltimateLossSelection(
          row.UltimateLossSelection
        ),
        SelectedUltimateLoss:
          row.SelectedUltimateLoss !== null && row.SelectedUltimateLoss !== undefined
            ? toNumberValue(row.SelectedUltimateLoss)
            : calculateSelectedUltimateLoss(row),
      }));

      const totalRow = hydratedData.find(
        (row) => String(row.AccidentPeriod).toLowerCase() === "total"
      );
      const detailRows = hydratedData.filter(
        (row) => String(row.AccidentPeriod).toLowerCase() !== "total"
      );

      setProvidedTotalRow(totalRow || null);
      setRowData(detailRows);
    } catch (err) {
      console.error("Error loading data:", err);
    }
  };

  useEffect(() => {}, []);

  const CustomDropdown = (props) => {
    if (props.node?.rowPinned) {
      return <span>{props.value || ""}</span>;
    }

    const [value, setValue] = useState(props.value);

    const handleChange = (e) => {
      setValue(e.value);
      props.node.setDataValue(props.colDef.field, e.value);

      const rowAfterSelection = {
        ...props.node.data,
        UltimateLossSelection: e.value,
      };

      // Recompute derived selected ultimate loss immediately after selection change.
      props.node.setDataValue(
        "SelectedUltimateLoss",
        calculateSelectedUltimateLoss(rowAfterSelection)
      );
    };

    return (
      <Dropdown
        value={value}
        options={ultimateLossSelectionOptions}
        onChange={handleChange}
        placeholder="Select Ultimate Loss"
        className="custom-aggrid-dropdown"
        checkmark={true}
        highlightOnSelect={true}
      />
    );
  };

  const ManualSelectedCellRenderer = (props) => {
    if (props.node?.rowPinned) {
      return <span>{numberFormatter(props)}</span>;
    }

    const [value, setValue] = useState(
      props.value !== null && props.value !== undefined ? String(props.value) : "",
    );
    const [comment, setComment] = useState(
      props.data?.ManualSelectedUltimateLossComment || "",
    );
    const overlayRef = useRef(null);

    useEffect(() => {
      setValue(
        props.value !== null && props.value !== undefined ? String(props.value) : "",
      );
      setComment(props.data?.ManualSelectedUltimateLossComment || "");
    }, [props.value, props.data?.ManualSelectedUltimateLossComment]);

    const parseInputValue = (rawValue) => {
      if (rawValue === null || rawValue === undefined || String(rawValue).trim() === "") {
        return 0;
      }
      return Number(String(rawValue).replace(/,/g, "")) || 0;
    };

    const handleManualValueChange = (event) => {
      const rawValue = event.target.value;
      setValue(rawValue);

      const parsedValue = parseInputValue(rawValue);
      props.node.setDataValue("ManualSelectedUltimateLoss", parsedValue);

      const rowAfterManualChange = {
        ...props.node.data,
        ManualSelectedUltimateLoss: parsedValue,
      };

      props.node.setDataValue(
        "SelectedUltimateLoss",
        calculateSelectedUltimateLoss(rowAfterManualChange),
      );
    };

    const handleCommentChange = (event) => {
      const nextComment = event.target.value;
      setComment(nextComment);
      props.node.setDataValue("ManualSelectedUltimateLossComment", nextComment);
    };

    return (
      <div className="manual-selected-cell">
        <InputText type="text" className="p-inputtext-sm manual-selected-input" placeholder="Enter value" value={value}
          onChange={handleManualValueChange} />

        <Button icon="pi pi-comment" className='manual-selected-comment-btn' rounded text severity="warning" title={comment ? "Edit comment" : "Add comment"}
          onClick={(event) => overlayRef.current?.toggle(event)} />
        <OverlayPanel
          ref={overlayRef}
          appendTo={document.body}
          showCloseIcon
          ariaCloseLabel="Close comment"
          className="manual-selected-comment-popover"
        >
          <InputTextarea
            value={comment}
            onChange={handleCommentChange}
            placeholder="Enter comment"
            rows={4}
            className="manual-selected-comment-textarea"
          />
        </OverlayPanel>
      </div>
    );
  };

  const columnDefs = [
    {
      headerName: "Accident Period",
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
      headerName: "Paid Loss DM Ultimate",
      field: "PaidLossDMUltimate",
      valueFormatter: numberFormatter,
      wrapHeaderText: true,
      autoHeaderHeight: true,
      resizable: true,
      headerComponent: PaidDmCellRenderer,
      headerComponentParams: {
        setActivePath, // ✅ REQUIRED
      },
    },
    {
      headerName: "Incurred Loss DM Ultimate",
      field: "IncurredLossDMUltimate",
      valueFormatter: numberFormatter,
      wrapHeaderText: true,
      autoHeaderHeight: true,
      resizable: true,
      headerComponent: PaidDmCellRenderer,
      headerComponentParams: {
        setActivePath, // ✅ REQUIRED
      },
    },
    {
      headerName: "Case Outstanding DM Ultimate",
      field: "CaseOutstandingDMUltimate",
      valueFormatter: numberFormatter,
      wrapHeaderText: true,
      autoHeaderHeight: true,
      resizable: true,
      headerComponent: PaidDmCellRenderer,
      headerComponentParams: {
        setActivePath, // ✅ REQUIRED
      },
    },
    {
      headerName: "Incurred Loss BF Ultimate - Based on Loss Ratio",
      field: "IncurredLossBFUltimateBasedOnLossRatio",
      valueFormatter: numberFormatter,
      wrapHeaderText: true,
      autoHeaderHeight: true,
      resizable: true,
      headerComponent: PaidDmCellRenderer,
      headerComponentParams: {
        setActivePath, // ✅ REQUIRED
      },
    },
    {
      headerName: "Paid Loss BF Ultimate - Based on Loss Ratio",
      field: "PaidLossBFUltimateBasedOnLossRatio",
      valueFormatter: numberFormatter,
      wrapHeaderText: true,
      autoHeaderHeight: true,
      resizable: true,
      headerComponent: PaidDmCellRenderer,
      headerComponentParams: {
        setActivePath, // ✅ REQUIRED
      },
    },
    {
      headerName: "Ultimate Loss - Based on Selected Loss Ratio",
      field: "UltimateLossBasedOnSelectedLossRatio",
      valueFormatter: numberFormatter,
      wrapHeaderText: true,
      autoHeaderHeight: true,
      resizable: true,
      headerComponent: PaidDmCellRenderer,
      headerComponentParams: {
        setActivePath, // ✅ REQUIRED
      },
    },
    {
      headerName: "Manual Selected - Selected Ultimate Loss",
      field: "ManualSelectedUltimateLoss",
      cellClass: 'editable-cell',
      wrapHeaderText: true,
      autoHeaderHeight: true,
      resizable: true,
      cellRenderer: ManualSelectedCellRenderer,
    },
    {
      headerName: "Prior Selected Ultimate Loss",
      field: "PriorSelectedUltimateLoss",
      valueFormatter: numberFormatter,
      wrapHeaderText: true,
      autoHeaderHeight: true,
      resizable: true,
    },
    {
      headerName: "Ultimate Loss Selection",
      field: "UltimateLossSelection",
      minWidth: 200,
      valueFormatter: numberFormatter,
      wrapHeaderText: true,
      autoHeaderHeight: true,
      resizable: true,
      cellRenderer: CustomDropdown,
      valueFormatter: (params) => {
        if (params.node?.rowPinned) {
          return params.value ? params.value.toLocaleString("en-US") : "0";
        }
        return params.value ? params.value.toLocaleString("en-US") : "0";
      },
    },
    {
      headerName: " Selected Ultimate Loss",
      field: "SelectedUltimateLoss",
      valueFormatter: numberFormatter,
      wrapHeaderText: true,
      autoHeaderHeight: true,
      resizable: true,
    },
  ];

  // Build pinned total row either from API-provided total or client-side aggregation.
  const calculateTotals = (data) => {
    if (providedTotalRow) {
      return [
        {
          AccidentPeriod: "Total",
          PaidLossDMUltimate: Number(providedTotalRow.PaidLossDMUltimate) || 0,
          IncurredLossDMUltimate:
            Number(providedTotalRow.IncurredLossDMUltimate) || 0,
          CaseOutstandingDMUltimate:
            Number(providedTotalRow.CaseOutstandingDMUltimate) || 0,
          IncurredLossBFUltimateBasedOnLossRatio:
            Number(providedTotalRow.IncurredLossBFUltimateBasedOnLossRatio) ||
            0,
          PaidLossBFUltimateBasedOnLossRatio:
            Number(providedTotalRow.PaidLossBFUltimateBasedOnLossRatio) || 0,
          UltimateLossBasedOnSelectedLossRatio:
            Number(providedTotalRow.UltimateLossBasedOnSelectedLossRatio) || 0,
          PriorSelectedUltimateLoss:
            Number(providedTotalRow.PriorSelectedUltimateLoss) || 0,
          SelectedUltimateLoss:
            Number(providedTotalRow.SelectedUltimateLoss) || 0,
        },
      ];
    }

    let PaidLossDMUltimate = 0;
    let IncurredLossDMUltimate = 0;
    let CaseOutstandingDMUltimate = 0;
    let IncurredLossBFUltimateBasedOnLossRatio = 0;
    let PaidLossBFUltimateBasedOnLossRatio = 0;
    let UltimateLossBasedOnSelectedLossRatio = 0;
    let PriorSelectedUltimateLoss = 0;
    let SelectedUltimateLoss = 0;

    data.forEach((row) => {
      PaidLossDMUltimate += Number(row.PaidLossDMUltimate) || 0;
      IncurredLossDMUltimate += Number(row.IncurredLossDMUltimate) || 0;
      CaseOutstandingDMUltimate += Number(row.CaseOutstandingDMUltimate) || 0;
      IncurredLossBFUltimateBasedOnLossRatio +=
        Number(row.IncurredLossBFUltimateBasedOnLossRatio) || 0;
      PaidLossBFUltimateBasedOnLossRatio +=
        Number(row.PaidLossBFUltimateBasedOnLossRatio) || 0;
      UltimateLossBasedOnSelectedLossRatio +=
        Number(row.UltimateLossBasedOnSelectedLossRatio) || 0;
      PriorSelectedUltimateLoss += Number(row.PriorSelectedUltimateLoss) || 0;
      SelectedUltimateLoss += Number(row.SelectedUltimateLoss) || 0;
    });

    return [
      {
        AccidentPeriod: "Total", // ✅ text will show
        PaidLossDMUltimate,
        IncurredLossDMUltimate,
        CaseOutstandingDMUltimate,
        IncurredLossBFUltimateBasedOnLossRatio,
        PaidLossBFUltimateBasedOnLossRatio,
        UltimateLossBasedOnSelectedLossRatio,
        PriorSelectedUltimateLoss,
        SelectedUltimateLoss,
      },
    ];
  };

  const handleCellValueChanged = (params) => {
    if (params.node?.rowPinned) {
      return;
    }

    // Keep SelectedUltimateLoss derived from current row selection.
    params.node.setDataValue(
      "SelectedUltimateLoss",
      calculateSelectedUltimateLoss(params.data),
    );

    // Refresh only pinned totals row to avoid full-table re-render.
    const latestData = [];
    params.api.forEachNode((node) => {
      if (!node.rowPinned) {
        latestData.push(node.data);
      }
    });
    params.api.setGridOption("pinnedBottomRowData", calculateTotals(latestData));
  };

  return (
    <div className="UltimateSelection-component">
      <GenericAgGrid
        rowData={rowData}
        columnDefs={columnDefs}
        pinnedBottomRowData={calculateTotals(rowData)}
        onCellValueChanged={handleCellValueChanged}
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

export default UltimateSelection;
