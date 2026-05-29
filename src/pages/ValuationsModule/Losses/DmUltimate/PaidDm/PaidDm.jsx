import { useEffect } from "react";
import { useRef } from "react";
import { useState } from "react";
import GenericAgGrid from "../../../../../components/GenericAgGrid/GenericAgGrid";
import { fetchLocalJsonDynamic } from "../../../../../services/api";
import { Button } from "primereact/button";
import { InputText } from "primereact/inputtext";
import { InputTextarea } from "primereact/inputtextarea";
import { OverlayPanel } from "primereact/overlaypanel";
import "./PaidDm.scss";

const PaidDm = ({ tab, index, level }) => {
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

  const applyPaidDmFormulas = (row) => {
    const cumulativePaidLoss = toNumber(row.CumulativePaidLoss);
    const largeLossesPaid = toNumber(row.LargeLossesPaid);
    const largeLossesIncurred = toNumber(row.LargeLossesIncurred);
    const selectedPaidLossCDF = toNumber(row.SelectedPaidLossCDF);

    const cumulativePaidLossXLargeLossesPaid = cumulativePaidLoss - largeLossesPaid;
    const paidLossDMUltimate =
      cumulativePaidLossXLargeLossesPaid * selectedPaidLossCDF + largeLossesIncurred;

    return {
      ...row,
      LargeLossesPaid: largeLossesPaid,
      LargeLossesIncurred: largeLossesIncurred,
      CumulativePaidLossXLargeLossesPaid: cumulativePaidLossXLargeLossesPaid,
      PaidLossDMUltimate: Math.round(paidLossDMUltimate),
    };
  };

  const handleCellValueChanged = (params) => {
    if (params.node?.rowPinned) return;

    const updatedRow = applyPaidDmFormulas(params.data);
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

  const createLargeLossCellRenderer = (fieldName, commentFieldName, placeholder) => {
    return function LargeLossCellRenderer(props) {
      if (props.node?.rowPinned) {
        return <span>{props.value ? new Intl.NumberFormat("en-US").format(props.value) : ""}</span>;
      }

      const [value, setValue] = useState(
        props.value !== null && props.value !== undefined ? String(props.value) : ""
      );
      const [comment, setComment] = useState(
        props.data?.[commentFieldName] || ""
      );
      const overlayRef = useRef(null);

      useEffect(() => {
        setValue(
          props.value !== null && props.value !== undefined ? String(props.value) : ""
        );
        setComment(props.data?.[commentFieldName] || "");
      }, [props.value, props.data?.[commentFieldName]]);

      const commitValue = (rawValue) => {
        const committedValue = toNumber(rawValue);
        const updatedRow = applyPaidDmFormulas({
          ...props.node.data,
          [fieldName]: committedValue,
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
        props.node.setDataValue(commentFieldName, nextComment);
      };

      return (
        <div className="paid-dm-inline-cell">
          <InputText
            type="text"
            className="p-inputtext-sm paid-dm-inline-input"
            placeholder={placeholder}
            value={value}
            onChange={handleValueChange}
            onBlur={handleValueBlur}
            onKeyDown={handleValueKeyDown}
          />
          <Button
            icon="pi pi-comment"
            className="paid-dm-inline-comment-btn"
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
            className="paid-dm-inline-comment-popover"
          >
            <InputTextarea
              value={comment}
              onChange={handleCommentChange}
              placeholder="Enter comment"
              rows={4}
              className="paid-dm-inline-comment-textarea"
            />
          </OverlayPanel>
        </div>
      );
    };
  };

  const LargeLossesPaidCellRenderer = createLargeLossCellRenderer(
    "LargeLossesPaid",
    "LargeLossesPaidComment",
    "Enter paid loss"
  );

  const LargeLossesIncurredCellRenderer = createLargeLossCellRenderer(
    "LargeLossesIncurred",
    "LargeLossesIncurredComment",
    "Enter incurred loss"
  );


  const loadData = async () => {
    try {
      // Load local/mock DM dataset for paid-loss workflow.
      const data = await fetchLocalJsonDynamic("paidDm.json");

      setRowData(data.map(applyPaidDmFormulas));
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
        // If this is the pinned row, show text "Total"
        if (params.node.rowPinned) {
          return "Total";
        }
        return params.value; // else show normal value
      },
    },
    {
      headerName: "Cumulative Paid Loss",
      headerTooltip: "Cumulative Paid Loss",
      field: "CumulativePaidLoss",
      wrapHeaderText: true,
      autoHeaderHeight: true,
      resizable: true,
      valueFormatter: (params) => {
        return new Intl.NumberFormat("en-US").format(params.value);
      },
    },
    {
      headerName: "Large Losses Paid",
      headerTooltip: "Large Losses Paid",
      field: "LargeLossesPaid",
      wrapHeaderText: true,
      autoHeaderHeight: true,
      resizable: true,
      autoHeaderHeight: true,
      wrapHeaderText: true,
      cellClass: 'editable-cell',
      cellRenderer: LargeLossesPaidCellRenderer,
      valueFormatter: (params) => {
        return new Intl.NumberFormat("en-US").format(params.value);
      },
    },
    {
      headerName: "Large Losses Incurred",
      headerTooltip: "Large Losses Incurred",
      field: "LargeLossesIncurred",
      wrapHeaderText: true,
      autoHeaderHeight: true,
      resizable: true,
      autoHeaderHeight: true,
      wrapHeaderText: true,
      cellClass: 'editable-cell',
      cellRenderer: LargeLossesIncurredCellRenderer,
      valueFormatter: (params) => {
        return new Intl.NumberFormat("en-US").format(params.value);
      },
    },
    {
      headerName: "Cumulative Paid Loss x Large Losses Paid",
      headerTooltip: "Cumulative Paid Loss x Large Losses Paid",
      field: "CumulativePaidLossXLargeLossesPaid",
      wrapHeaderText: true,
      autoHeaderHeight: true,
      resizable: true,
      valueFormatter: (params) => {
        return new Intl.NumberFormat("en-US").format(params.value);
      },
    },
    {
      headerName: "Selected Paid Loss CDF",
      headerTooltip: "Selected Paid Loss CDF",
      field: "SelectedPaidLossCDF",
      wrapHeaderText: true,
      autoHeaderHeight: true,
      resizable: true,
    },
    {
      headerName: "Selected Paid Loss % Developed",
      headerTooltip: "Selected Paid Loss % Developed",
      field: "SelectedPaidLossPercentDeveloped",
      wrapHeaderText: true,
      autoHeaderHeight: true,
      resizable: true,
    },
    {
      headerName: "Paid Loss DM Ultimate",
      headerTooltip: "Paid Loss DM Ultimate",
      field: "PaidLossDMUltimate",
      wrapHeaderText: true,
      autoHeaderHeight: true,
      resizable: true,
      valueFormatter: (params) => {
        return new Intl.NumberFormat("en-US").format(params.value);
      },
    },
  ];

  // Build pinned summary row from current detail rows.
  const calculateTotals = (data) => {
    let CumulativePaidLoss = 0;
    let LargeLossesPaid = 0;
    let LargeLossesIncurred = 0;
    let CumulativePaidLossXLargeLossesPaid = 0;
    let PaidLossDMUltimate = 0;

    data.forEach((row) => {
      CumulativePaidLoss += Number(row.CumulativePaidLoss) || 0;
      LargeLossesPaid += Number(row.LargeLossesPaid) || 0;
      LargeLossesIncurred += Number(row.LargeLossesIncurred) || 0;
      CumulativePaidLossXLargeLossesPaid +=
        Number(row.CumulativePaidLossXLargeLossesPaid) || 0;
      PaidLossDMUltimate += Number(row.PaidLossDMUltimate) || 0;
    });

    return [
      {
        AccidentPeriod: "Total", // ✅ text will show
        CumulativePaidLoss,
        LargeLossesPaid,
        LargeLossesIncurred,
        CumulativePaidLossXLargeLossesPaid,
        PaidLossDMUltimate,
      },
    ];
  };

  return (
    <div className="PaidDm-component">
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

export default PaidDm;
