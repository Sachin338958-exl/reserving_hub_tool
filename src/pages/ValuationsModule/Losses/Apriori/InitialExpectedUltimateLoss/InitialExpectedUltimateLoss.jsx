import { useEffect } from "react";
import { useRef } from "react";
import { useState } from "react";
import GenericAgGrid from "../../../../../components/GenericAgGrid/GenericAgGrid";
import { fetchLocalJsonDynamic } from "../../../../../services/api";
import { Button } from "primereact/button";
import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";
import { InputTextarea } from "primereact/inputtextarea";
import { OverlayPanel } from "primereact/overlaypanel";
import "./InitialExpectedUltimateLoss.scss";

const INCURRED_DM_ULTIMATE_OUTLIER_VALUE = 46282;
const INCURRED_DM_ULTIMATE_OUTLIER_TOOLTIP =
  "This is an outlier. Recommended to Exclude.";

const InitialExpectedUltimateLoss = ({ tab, index, level }) => {
  // Detail grid rows. Pinned total row is calculated separately.
  const [rowData, setRowData] = useState([]);

  useEffect(() => {
    // if (index === 0) { // Check if the Exposures tab is active
    loadData();
    // }
  }, [index]); // Re-run when index changes

  const handleOnCellClicked = (dataC) => {
  };

  const calculateSelectedInitialExpectedUltimateLoss = (row) => {
    // Business rule: selection controls whether manual or weighted average is used.
    const selection = row?.InitialExpectedUltimateLossSelection;

    if (selection === "Manual") {
      return Number(row?.ManualInputInitialExpectedUltimateLoss) || 0;
    }

    return Number(row?.WeightedAverageInitialExpectedUltimateLoss) || 0;
  };

  const getIncurredLossDmUltimateTooltip = (params) => {
    if (params.node?.rowPinned) {
      return undefined;
    }

    return Number(params.value) === INCURRED_DM_ULTIMATE_OUTLIER_VALUE
      ? INCURRED_DM_ULTIMATE_OUTLIER_TOOLTIP
      : undefined;
  };

  const isIncurredLossDmUltimateOutlier = (params) => {
    if (params.node?.rowPinned) {
      return false;
    }

    return Number(params.value) === INCURRED_DM_ULTIMATE_OUTLIER_VALUE;
  };

  const loadData = async () => {
    try {
      // Fetch from REST API
      const data = await fetchLocalJsonDynamic(
        "initialExpectedUltimateLoss.json",
      );

      const hydratedData = (data || []).map((row) => ({
        ...row,
        ManualInputInitialExpectedUltimateLossComment:
          row.ManualInputInitialExpectedUltimateLossComment || "",
        // Keep derived field in sync at load time.
        InitialExpectedUltimateLoss:
          calculateSelectedInitialExpectedUltimateLoss(row),
      }));

      setRowData(hydratedData);
    } catch (err) {
      console.error("Error loading data:", err);
    }
  };

  const CustomDropdown = (props) => {
    // If this is the pinned bottom row (Total), just show the value as text
    if (props.node?.rowPinned) {
      return <span>{props.value || ""}</span>;
    }

    const [value, setValue] = useState(props.value);

    const options = [
      { label: "Weighted Average", value: "Weighted Average" },
      { label: "Manual", value: "Manual" },
    ];

    const handleChange = (e) => {
      setValue(e.value);
      props.node.setDataValue(props.colDef.field, e.value);

      // Recompute derived column immediately after selection changes.
      const selectedValue =
        e.value === "Manual"
          ? Number(props.node.data?.ManualInputInitialExpectedUltimateLoss) || 0
          : Number(props.node.data?.WeightedAverageInitialExpectedUltimateLoss) ||
            0;

      props.node.setDataValue("InitialExpectedUltimateLoss", selectedValue);
    };

    return (
      <Dropdown
        value={value}
        options={options}
        onChange={handleChange}
        placeholder="Select Loss Ultimate "
        className="custom-aggrid-dropdown"
        checkmark={true}
        highlightOnSelect={true}
      />
    );
  };

  const toNumberValue = (value) => {
    if (value === null || value === undefined || String(value).trim() === "") {
      return 0;
    }

    return Number(String(value).replace(/,/g, "")) || 0;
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

  const ManualInputInitialExpectedUltimateLossCellRenderer = (props) => {
    if (props.node?.rowPinned) {
      return <span>{props.value ? new Intl.NumberFormat("en-US").format(props.value) : ""}</span>;
    }

    const [value, setValue] = useState(
      props.value !== null && props.value !== undefined ? String(props.value) : "",
    );
    const [comment, setComment] = useState(
      props.data?.ManualInputInitialExpectedUltimateLossComment || "",
    );
    const overlayRef = useRef(null);

    useEffect(() => {
      setValue(
        props.value !== null && props.value !== undefined ? String(props.value) : "",
      );
      setComment(props.data?.ManualInputInitialExpectedUltimateLossComment || "");
    }, [props.value, props.data?.ManualInputInitialExpectedUltimateLossComment]);

    const commitManualInputValue = (rawValue) => {
      const committedValue = toNumberValue(rawValue);
      props.node.setDataValue("ManualInputInitialExpectedUltimateLoss", committedValue);

      const rowAfterChange = {
        ...props.node.data,
        ManualInputInitialExpectedUltimateLoss: committedValue,
      };

      props.node.setDataValue(
        "InitialExpectedUltimateLoss",
        calculateSelectedInitialExpectedUltimateLoss(rowAfterChange),
      );

      setValue(String(committedValue));
      refreshPinnedTotals(props.api);
    };

    const handleValueChange = (event) => {
      setValue(event.target.value);
    };

    const handleValueBlur = () => {
      commitManualInputValue(value);
    };

    const handleValueKeyDown = (event) => {
      if (event.key === "Enter") {
        commitManualInputValue(value);
        event.currentTarget.blur();
      }
    };

    const handleCommentChange = (event) => {
      const nextComment = event.target.value;
      setComment(nextComment);
      props.node.setDataValue("ManualInputInitialExpectedUltimateLossComment", nextComment);
    };

    return (
      <div className="manual-initial-expected-cell">
        <InputText
          type="text"
          className="p-inputtext-sm manual-initial-expected-input"
          placeholder="Enter initial ultimate loss"
          value={value}
          onChange={handleValueChange}
          onBlur={handleValueBlur}
          onKeyDown={handleValueKeyDown}
        />
        <Button
          icon="pi pi-comment"
          className="manual-initial-expected-comment-btn"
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
          className="manual-initial-expected-comment-popover"
        >
          <InputTextarea
            value={comment}
            onChange={handleCommentChange}
            placeholder="Enter comment"
            rows={4}
            className="manual-initial-expected-comment-textarea"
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
      resizable: true,
      wrapHeaderText: true,
      autoHeaderHeight: true,
      cellRenderer: (params) => {
        if (params.node.rowPinned) return "Total";
        return params.value;
      },
    },
    {
      headerName: "Incurred Loss DM Ultimate",
      field: "IncurredLossDMUltimate",
      resizable: true,
      wrapHeaderText: true,
      autoHeaderHeight: true,
      tooltipValueGetter: getIncurredLossDmUltimateTooltip,
      cellClass: (params) =>
        isIncurredLossDmUltimateOutlier(params)
          ? "initial-expected-outlier-cell"
          : "",
      valueFormatter: (params) => {
        return new Intl.NumberFormat("en-US").format(params.value);
      },
    },
    {
      headerName: " Manual weight",
      field: "IncurredWeight",
      resizable: true,
      wrapHeaderText: true,
      autoHeaderHeight: true,
      singleClickEdit: true,
      cellClass: 'editable-cell',
      editable: (params) => !params.node.rowPinned,
      cellEditor: 'agTextCellEditor',
      valueParser: (params) => {
        if (!params.newValue) return 0;
        return Number(params.newValue.toString().replace(/,/g, '')) || 0;
      },
      valueFormatter: (params) => {
        if (params.value === null || params.value === undefined) return "";
        return new Intl.NumberFormat("en-US").format(params.value);
      },
    },
    {
      headerName: "Paid Loss DM Ultimate",
      field: "PaidLossDMUltimate",
      resizable: true,
      wrapHeaderText: true,
      autoHeaderHeight: true,
      valueFormatter: (params) => {
        return new Intl.NumberFormat("en-US").format(params.value);
      },
    },
    {
      headerName: " Manual weight",
      field: "PaidWeight",
      resizable: true,
      wrapHeaderText: true,
      autoHeaderHeight: true,
      singleClickEdit: true,
      cellClass: 'editable-cell',
      editable: (params) => !params.node.rowPinned,
      cellEditor: 'agTextCellEditor',
      valueParser: (params) => {
        if (!params.newValue) return 0;
        return Number(params.newValue.toString().replace(/,/g, '')) || 0;
      },
      valueFormatter: (params) => {
        if (params.value === null || params.value === undefined) return "";
        return new Intl.NumberFormat("en-US").format(params.value);
      },
    },
    {
      headerName: "Weighted Average - Initial Expected Ultimate Loss",
      field: "WeightedAverageInitialExpectedUltimateLoss",
      resizable: true,
      wrapHeaderText: true,
      autoHeaderHeight: true,
      valueFormatter: (params) => {
        return new Intl.NumberFormat("en-US").format(params.value);
      },
    },
    {
      headerName: "Manual Input - Initial Expected Ultimate Loss",
      field: "ManualInputInitialExpectedUltimateLoss",
      resizable: true,
      wrapHeaderText: true,
      autoHeaderHeight: true,
      cellClass: 'editable-cell',
      cellRenderer: ManualInputInitialExpectedUltimateLossCellRenderer,
      valueFormatter: (params) => {
        if (params.value === null || params.value === undefined) return "";
        return new Intl.NumberFormat("en-US").format(params.value);
      }
    },
    {
      headerName: "Initial Expected Ultimate Loss Selection",
      field: "InitialExpectedUltimateLossSelection",
      minWidth: 200,
      resizable: true,
      wrapHeaderText: true,
      autoHeaderHeight: true,
      cellRenderer: CustomDropdown,
      valueFormatter: (params) => {
        if (params.node?.rowPinned) {
          return params.value ? params.value.toLocaleString("en-US") : "0";
        }
        return params.value ? params.value.toLocaleString("en-US") : "0";
      },
    },
    {
      headerName: "Initial Expected Ultimate Loss",
      field: "InitialExpectedUltimateLoss",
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
    let IncurredLossDMUltimate = 0;
    let IncurredWeight = 0;
    let PaidLossDMUltimate = 0;
    let PaidWeight = 0;
    let WeightedAverageInitialExpectedUltimateLoss = 0;
    let ManualInputInitialExpectedUltimateLoss = 0;
    let InitialExpectedUltimateLoss = 0;

    data.forEach((row) => {
      IncurredLossDMUltimate += Number(row.IncurredLossDMUltimate) || 0;
      IncurredWeight += Number(row.IncurredWeight) || 0;
      PaidLossDMUltimate += Number(row.PaidLossDMUltimate) || 0;
      PaidWeight += Number(row.PaidWeight) || 0;
      WeightedAverageInitialExpectedUltimateLoss +=
        Number(row.WeightedAverageInitialExpectedUltimateLoss) || 0;
      ManualInputInitialExpectedUltimateLoss +=
        Number(row.ManualInputInitialExpectedUltimateLoss) || 0;
      InitialExpectedUltimateLoss +=
        Number(row.InitialExpectedUltimateLoss) || 0;
    });

    return [
      {
        AccidentPeriod: "Total", // ✅ text will show
        IncurredLossDMUltimate,
        IncurredWeight,
        PaidLossDMUltimate,
        PaidWeight,
        WeightedAverageInitialExpectedUltimateLoss,
        ManualInputInitialExpectedUltimateLoss,
        InitialExpectedUltimateLoss,
      },
    ];
  };

  const handleCellValueChanged = (params) => {
    if (params.node?.rowPinned) {
      return;
    }

    // Update only the edited row's derived value, avoiding whole-table refresh.
    const updatedInitialExpectedUltimateLoss =
      calculateSelectedInitialExpectedUltimateLoss(params.data);
    params.node.setDataValue(
      "InitialExpectedUltimateLoss",
      updatedInitialExpectedUltimateLoss,
    );

    // Recompute and refresh pinned totals row only.
    const latestData = [];
    params.api.forEachNode((node) => {
      if (!node.rowPinned) {
        latestData.push(node.data);
      }
    });
    params.api.setGridOption("pinnedBottomRowData", calculateTotals(latestData));
  };

  return (
    <div className="InitialExpectedUltimateLoss-component">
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
        tooltipShowMode={"always"}
         // ✅ Key property
        stopEditingWhenCellsLoseFocus={true}
      />
    </div>
  );
};

export default InitialExpectedUltimateLoss;
