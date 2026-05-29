import { useEffect } from "react";
import { useRef } from "react";
import { useState } from "react";
import GenericAgGrid from "../../../../../components/GenericAgGrid/GenericAgGrid";
import { fetchLocalJsonDynamic } from "../../../../../services/api";
import { Button } from "primereact/button";
import { InputText } from "primereact/inputtext";
import { InputTextarea } from "primereact/inputtextarea";
import { OverlayPanel } from "primereact/overlaypanel";
import "./IncurredDm.scss";

const IncurredDm = ({ tab, index, level }) => {
  // Detail grid rows. Pinned total row is calculated separately.
  const [rowData, setRowData] = useState([]);

  useEffect(() => {
    // if (index === 0) { // Check if the Exposures tab is active
    loadData();
    // }
  }, [index]); // Re-run when index changes

  const handleOnCellClicked = (dataC) => {
  };

  const toNumber = (value) => {
    if (value === null || value === undefined || value === "") return 0;
    return Number(String(value).replace(/,/g, "")) || 0;
  };

  const applyIncurredDmFormulas = (row) => {
    const cumulativeIncurredLoss = toNumber(row.CumulativeIncurredLoss);
    const largeLossesIncurred = toNumber(row.LargeLossesIncurred);
    const selectedIncurredLossCDF = toNumber(row.SelectedIncurredLossCDF);

    const cumulativeIncurredLossXLargeLossesIncurred =
      cumulativeIncurredLoss - largeLossesIncurred;
    const incurredLossDMUltimate =
      cumulativeIncurredLossXLargeLossesIncurred * selectedIncurredLossCDF;

    return {
      ...row,
      LargeLossesIncurred: largeLossesIncurred,
      CumulativeIncurredLossXLargeLossesIncurred: cumulativeIncurredLossXLargeLossesIncurred,
      IncurredLossDMUltimate: Math.round(incurredLossDMUltimate),
    };
  };

  const handleCellValueChanged = (params) => {
    if (params.node?.rowPinned) return;

    const updatedRow = applyIncurredDmFormulas(params.data);
    params.node.setData(updatedRow);
    refreshPinnedTotals(params.api);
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

  const LargeLossesIncurredCellRenderer = (props) => {
    if (props.node?.rowPinned) {
      return <span>{props.value ? new Intl.NumberFormat("en-US").format(props.value) : ""}</span>;
    }

    const [value, setValue] = useState(
      props.value !== null && props.value !== undefined ? String(props.value) : ""
    );
    const [comment, setComment] = useState(props.data?.LargeLossesIncurredComment || "");
    const overlayRef = useRef(null);

    useEffect(() => {
      setValue(props.value !== null && props.value !== undefined ? String(props.value) : "");
      setComment(props.data?.LargeLossesIncurredComment || "");
    }, [props.value, props.data?.LargeLossesIncurredComment]);

    const commitValue = (rawValue) => {
      const committedValue = toNumber(rawValue);
      const updatedRow = applyIncurredDmFormulas({
        ...props.node.data,
        LargeLossesIncurred: committedValue,
      });

      props.node.setData(updatedRow);
      setValue(String(committedValue));
      refreshPinnedTotals(props.api);
    };

    const handleValueChange = (event) => {
      setValue(event.target.value);
    };

    const handleValueBlur = () => {
      commitValue(value);
    };

    const handleValueKeyDown = (event) => {
      if (event.key === "Enter") {
        commitValue(value);
        event.currentTarget.blur();
      }
    };

    const handleCommentChange = (event) => {
      const nextComment = event.target.value;
      setComment(nextComment);
      props.node.setDataValue("LargeLossesIncurredComment", nextComment);
    };

    return (
      <div className="incurred-dm-inline-cell">
        <InputText
          type="text"
          className="p-inputtext-sm incurred-dm-inline-input"
          placeholder="Enter incurred loss"
          value={value}
          onChange={handleValueChange}
          onBlur={handleValueBlur}
          onKeyDown={handleValueKeyDown}
        />
        <Button
          icon="pi pi-comment"
          className="incurred-dm-inline-comment-btn"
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
          className="incurred-dm-inline-comment-popover"
        >
          <InputTextarea
            value={comment}
            onChange={handleCommentChange}
            placeholder="Enter comment"
            rows={4}
            className="incurred-dm-inline-comment-textarea"
          />
        </OverlayPanel>
      </div>
    );
  };

  const loadData = async () => {
    try {
      // Load local/mock DM dataset for incurred-loss workflow.
      const data = await fetchLocalJsonDynamic("incurredDm.json");

      setRowData(data.map(applyIncurredDmFormulas));
    } catch (err) {
      console.error("Error loading data:", err);
    }
  };

  const columnDefs = [
    {
      headerName: "Accident Period",
      headerTooltip: "Accident Period",
      field: "AccidentPeriod",
      pinned: "left",
      resizable: true,
      wrapHeaderText: true,
      autoHeaderHeight: true,
      cellRenderer: (params) => {
        if (params.node.rowPinned) {
          return "Total";
        }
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
      headerName: "Large Losses Incurred",
      field: "LargeLossesIncurred",
      resizable: true,
      wrapHeaderText: true,
      autoHeaderHeight: true,
      cellClass: 'editable-cell',
      cellRenderer: LargeLossesIncurredCellRenderer,
       valueFormatter: (params) => {
        return new Intl.NumberFormat("en-US").format(params.value);
      },
    },
    {
      headerName: "Cumulative Incurred Loss x Large Losses Incurred",
      field: "CumulativeIncurredLossXLargeLossesIncurred",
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
      headerName: "Selected Incurred Loss % Developed",
      field: "SelectedIncurredLossPercentDeveloped",
      resizable: true,
      wrapHeaderText: true,
      autoHeaderHeight: true,
    },
    {
      headerName: "Incurred Loss DM Ultimate",
      field: "IncurredLossDMUltimate",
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
    let LargeLossesIncurred = 0;
    let CumulativeIncurredLossXLargeLossesIncurred = 0;
    let IncurredLossDMUltimate = 0;

    data.forEach((row) => {
      CumulativeIncurredLoss += Number(row.CumulativeIncurredLoss) || 0;
      LargeLossesIncurred += Number(row.LargeLossesIncurred) || 0;
      CumulativeIncurredLossXLargeLossesIncurred +=
        Number(row.CumulativeIncurredLossXLargeLossesIncurred) || 0;
      IncurredLossDMUltimate += Number(row.IncurredLossDMUltimate) || 0;
    });

    return [
      {
        AccidentPeriod: "Total", // ✅ text will show
        CumulativeIncurredLoss,
        LargeLossesIncurred,
        CumulativeIncurredLossXLargeLossesIncurred,
        IncurredLossDMUltimate,
      },
    ];
  };

  return (
    <div className="IncurredDm-component">
      <GenericAgGrid
        rowData={rowData}
        columnDefs={columnDefs}
        pinnedBottomRowData={calculateTotals(rowData)}
        suppressHorizontalScroll={false}
        pagination={false}
        paginationPageSize={10}
        onCellClicked={handleOnCellClicked}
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

export default IncurredDm;
