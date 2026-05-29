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
import "./LossRatios.scss";

const LossRatios = ({ tab, index, level }) => {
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
      // Fetch from REST API
      const data = await fetchLocalJsonDynamic("lossRatios.json");

      // Ensure selection field exists so dropdown renders consistently for all rows.
      setRowData(data.map(row => ({
        ...row,
        APrioriLossRatioSelection: row.APrioriLossRatioSelection || "",
        ManualSelectedLossRatioComment: row.ManualSelectedLossRatioComment || "",
      })));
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
      { label: "Prior Selected LR", value: "Prior Selected LR" },
      { label: "Detrended LR", value: "Detrended LR" },
    ];

    const handleChange = (e) => {
      setValue(e.value);
      // Store selected source label; downstream logic can use this to derive ratios.
      props.node.setDataValue(props.colDef.field, e.value);
    };

    return (
      <Dropdown
        value={value}
        options={options}
        onChange={handleChange}
        placeholder="Select Loss Ratio"
        className="custom-aggrid-dropdown"
        checkmark={true} highlightOnSelect={true}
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

  const ManualSelectedLossRatioCellRenderer = (props) => {
    if (props.node?.rowPinned) {
      return <span>{props.value || ""}</span>;
    }

    const [value, setValue] = useState(
      props.value !== null && props.value !== undefined ? String(props.value) : "",
    );
    const [comment, setComment] = useState(
      props.data?.ManualSelectedLossRatioComment || "",
    );
    const overlayRef = useRef(null);

    useEffect(() => {
      setValue(
        props.value !== null && props.value !== undefined ? String(props.value) : "",
      );
      setComment(props.data?.ManualSelectedLossRatioComment || "");
    }, [props.value, props.data?.ManualSelectedLossRatioComment]);

    const commitManualSelectedLossRatio = (rawValue) => {
      const committedValue = toNumberValue(rawValue);
      props.node.setDataValue("ManualSelectedLossRatio", committedValue);
      setValue(String(committedValue));
      refreshPinnedTotals(props.api);
    };

    const handleValueChange = (event) => {
      setValue(event.target.value);
    };

    const handleValueBlur = () => {
      commitManualSelectedLossRatio(value);
    };

    const handleValueKeyDown = (event) => {
      if (event.key === "Enter") {
        commitManualSelectedLossRatio(value);
        event.currentTarget.blur();
      }
    };

    const handleCommentChange = (event) => {
      const nextComment = event.target.value;
      setComment(nextComment);
      props.node.setDataValue("ManualSelectedLossRatioComment", nextComment);
    };

    return (
      <div className="manual-selected-loss-ratio-cell">
        <InputText
          type="text"
          className="p-inputtext-sm manual-selected-loss-ratio-input"
          placeholder="Enter loss ratio"
          value={value}
          onChange={handleValueChange}
          onBlur={handleValueBlur}
          onKeyDown={handleValueKeyDown}
        />
        <Button
          icon="pi pi-comment"
          className="manual-selected-loss-ratio-comment-btn"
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
          className="manual-selected-loss-ratio-comment-popover"
        >
          <InputTextarea
            value={comment}
            onChange={handleCommentChange}
            placeholder="Enter comment"
            rows={4}
            className="manual-selected-loss-ratio-comment-textarea"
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
      sortable: true,
      wrapHeaderText: true,
      autoHeaderHeight: true,
      cellRenderer: (params) => {
        if (params.node.rowPinned) return "Total";
        return params.value;
      },
    },
    {
      headerName: "Ultimate Premium",
      field: "UltimatePremium",
      resizable: true,
      sortable: true,
      wrapHeaderText: true,
      autoHeaderHeight: true,
      valueFormatter: (params) => {
        if (params.node?.rowPinned) {
          return params.value ? params.value.toLocaleString("en-US") : " ";
        }
        return params.value ? params.value.toLocaleString("en-US") : " ";
      },
    },
    {
      headerName: "Initial Expected Ultimate Loss",
      field: "InitialExpectedUltimateLoss",
      resizable: true,
      sortable: true,
      wrapHeaderText: true,
      autoHeaderHeight: true,
      valueFormatter: (params) => {
        if (params.node?.rowPinned) {
          return params.value ? params.value.toLocaleString("en-US") : " ";
        }
        return params.value ? params.value.toLocaleString("en-US") : " ";
      },
    },
    {
      headerName: "Observed Loss Ratio",
      field: "ObservedLossRatio",
      resizable: true,
      sortable: true,
      wrapHeaderText: true,
      autoHeaderHeight: true,
    },
    {
      headerName: "Loss Trends - Index",
      field: "LossTrendsIndex",
      resizable: true,
      sortable: true,
      wrapHeaderText: true,
      autoHeaderHeight: true,
    },
    {
      headerName: "Premium Trends - Index",
      field: "PremiumTrendsIndex",
      resizable: true,
      sortable: true,
      wrapHeaderText: true,
      autoHeaderHeight: true,
    },
    {
      headerName: "Trended Loss Ratio",
      field: "TrendedLossRatio",
      resizable: true,
      sortable: true,
      wrapHeaderText: true,
      autoHeaderHeight: true,
    },
    {
      headerName: "Weights",
      field: "Weights",
      resizable: true,
      sortable: true,
      wrapHeaderText: true,
      autoHeaderHeight: true,
      singleClickEdit: true,         // start edit on single click
      cellClass: 'editable-cell',
      editable: (params) => !params.node.rowPinned, // totals row not editable
      cellEditor: 'agTextCellEditor',
    },
    {
      headerName: "Detrended Loss Ratio",
      field: "DetrendedLossRatio",
      resizable: true,
      sortable: true,
      wrapHeaderText: true,
      autoHeaderHeight: true,
    },
    {
      headerName: "Manual Selected Loss Ratio",
      field: "ManualSelectedLossRatio",
      resizable: true,
      sortable: true,
      wrapHeaderText: true,
      autoHeaderHeight: true,
      cellClass: 'editable-cell',
      cellRenderer: ManualSelectedLossRatioCellRenderer,
      valueFormatter: (params) => {
        if (params.value === null || params.value === undefined) return "";
        return new Intl.NumberFormat("en-US").format(params.value);
      }
    },
    {
      headerName: "Prior Selected Loss Ratio",
      field: "PriorSelectedLossRatio",
      resizable: true,
      sortable: true,
      wrapHeaderText: true,
      autoHeaderHeight: true,

    },
    {
      headerName: "A-priori Loss Ratio - Selection",
      field: "APrioriLossRatioSelection",
      minWidth: 210, // <-- optional custom width
      resizable: true,
      sortable: true,
      wrapHeaderText: true,
      autoHeaderHeight: true,
      cellRenderer: CustomDropdown,
      valueFormatter: (params) => {
        if (params.node?.rowPinned) {
          return params.value ? params.value.toLocaleString("en-US") : " ";
        }
        return params.value ? params.value.toLocaleString("en-US") : " ";
      },
    },
    {
      headerName: "Selected A-priori Loss Ratio",
      field: "SelectedAPrioriLossRatio",
      resizable: true,
      sortable: true,
      wrapHeaderText: true,
      autoHeaderHeight: true,
      valueFormatter: (params) => {
        if (params.node?.rowPinned) {
          return params.value ? params.value.toLocaleString("en-US") : " ";
        }
        return params.value ? params.value.toLocaleString("en-US") : " ";
      },
    },
  ];

  // Build pinned summary row from current detail rows.
  const calculateTotals = (data) => {
    let UltimatePremium = 0;
    let ObservedLossRatio = 0;
    let LossTrendsIndex = 0;
    let PremiumTrendsIndex = 0;
    let TrendedLossRatio = 0;
    let Weights = 0;
    let DetrendedLossRatio = 0;
    let ManualSelectedLossRatio = 0;
    let PriorSelectedLossRatio = 0;
    let SelectedAPrioriLossRatio = 0;

    data.forEach((row) => {
      UltimatePremium += Number(row.UltimatePremium) || 0;
      ObservedLossRatio += Number(row.ObservedLossRatio) || 0;
      LossTrendsIndex += Number(row.LossTrendsIndex) || 0;
      PremiumTrendsIndex += Number(row.PremiumTrendsIndex) || 0;
      TrendedLossRatio += Number(row.TrendedLossRatio) || 0;
      Weights += Number(row.Weights) || 0;
      DetrendedLossRatio += Number(row.DetrendedLossRatio) || 0;
      ManualSelectedLossRatio += Number(row.ManualSelectedLossRatio) || 0;
      PriorSelectedLossRatio += Number(row.PriorSelectedLossRatio) || 0;
      SelectedAPrioriLossRatio += Number(row.SelectedAPrioriLossRatio) || 0;
    });

    return [
      {
        AccidentPeriod: "Total", // text will show
      },
    ];
  };

  const handleCellValueChanged = (params) => {
    if (params.node?.rowPinned) {
      return;
    }

    refreshPinnedTotals(params.api);
  };


  return (
    <div className="LossRatios-component">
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

export default LossRatios;
