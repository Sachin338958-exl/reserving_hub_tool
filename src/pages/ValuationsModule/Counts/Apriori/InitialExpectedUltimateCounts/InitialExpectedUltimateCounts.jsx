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
import "./InitialExpectedUltimateCounts.scss";

const numberFormatter = new Intl.NumberFormat("en-US");

const toNumber = (value) => {
    if (value === null || value === undefined || String(value).trim() === "") {
        return 0;
    }

    return Number(String(value).replace(/,/g, "")) || 0;
};

const computeWeightedAverage = (row) => {
    const reported = toNumber(row.ReportedCountsDMUltimate);
    const reportedWeight = toNumber(row.ReportedCountsWeight);
    const closed = toNumber(row.ClosedCountsDMUltimate);
    const closedWeight = toNumber(row.ClosedCountsWeight);

    const denominator = reportedWeight + closedWeight;
    if (!denominator) {
        return 0;
    }

    const weightedValue =
        (reported * reportedWeight + closed * closedWeight) / denominator;

    return Math.round(weightedValue);
};

const computeSelectedInitialExpectedUltimateCount = (row) => {
    if (row.InitialExpectedUltimateCountsSelection === "Manual Input") {
        return toNumber(row.ManualInputInitialExpectedUltimateCounts);
    }

    return toNumber(row.WeightedAverageInitialExpectedUltimateCounts);
};

const InitialExpectedUltimateCounts = ({ tab, index, level }) => {
    const [rowData, setRowData] = useState([]);

    useEffect(() => {
        loadData();
    }, [index]);

    const loadData = async () => {
        try {
            const data = await fetchLocalJsonDynamic("initialExpectedUltimateCounts.json");
            const hydratedData = (data || []).map((row) => {
                const rowWithDefaults = {
                    ...row,
                    ReportedCountsWeight: toNumber(row.ReportedCountsWeight) || 1,
                    ClosedCountsWeight: toNumber(row.ClosedCountsWeight) || 1,
                    ManualInputInitialExpectedUltimateCounts:
                        toNumber(row.ManualInputInitialExpectedUltimateCounts) || 0,
                    InitialExpectedUltimateCountsSelection:
                        row.InitialExpectedUltimateCountsSelection || "Weighted Average",
                    ReportedCountsWeightComment: row.ReportedCountsWeightComment || "",
                    ClosedCountsWeightComment: row.ClosedCountsWeightComment || "",
                    ManualInputInitialExpectedUltimateCountsComment:
                        row.ManualInputInitialExpectedUltimateCountsComment || "",
                };

                const weightedAverage = computeWeightedAverage(rowWithDefaults);

                return {
                    ...rowWithDefaults,
                    WeightedAverageInitialExpectedUltimateCounts: weightedAverage,
                    InitialExpectedUltimateCounts: computeSelectedInitialExpectedUltimateCount({
                        ...rowWithDefaults,
                        WeightedAverageInitialExpectedUltimateCounts: weightedAverage,
                    }),
                };
            });

            setRowData(hydratedData);
        } catch (err) {
            console.error("Error loading Initial Expected Ultimate Counts data:", err);
        }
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

    const recalculateRow = (node, updatedFields = {}) => {
        const baseRow = {
            ...node.data,
            ...updatedFields,
        };

        const weightedAverage = computeWeightedAverage(baseRow);
        const nextRow = {
            ...baseRow,
            WeightedAverageInitialExpectedUltimateCounts: weightedAverage,
            InitialExpectedUltimateCounts: computeSelectedInitialExpectedUltimateCount({
                ...baseRow,
                WeightedAverageInitialExpectedUltimateCounts: weightedAverage,
            }),
        };

        node.setData(nextRow);
    };

    const createEditableCommentCellRenderer = (
        fieldName,
        commentFieldName,
        placeholder,
    ) => {
        return function EditableCommentCellRenderer(props) {
            if (props.node?.rowPinned) {
                return (
                    <span>
                        {props.value ? numberFormatter.format(props.value) : ""}
                    </span>
                );
            }

            const [value, setValue] = useState(
                props.value !== null && props.value !== undefined ? String(props.value) : "",
            );
            const [comment, setComment] = useState(props.data?.[commentFieldName] || "");
            const overlayRef = useRef(null);

            useEffect(() => {
                setValue(
                    props.value !== null && props.value !== undefined
                        ? String(props.value)
                        : "",
                );
                setComment(props.data?.[commentFieldName] || "");
            }, [props.value, props.data?.[commentFieldName]]);

            const commitValue = (rawValue) => {
                const committedValue = toNumber(rawValue);
                recalculateRow(props.node, {
                    [fieldName]: committedValue,
                });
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
                <div className="counts-apriori-editable-cell-wrap">
                    <InputText
                        type="text"
                        className="p-inputtext-sm counts-apriori-editable-input"
                        placeholder={placeholder}
                        value={value}
                        onChange={handleValueChange}
                        onBlur={handleValueBlur}
                        onKeyDown={handleValueKeyDown}
                    />
                    <Button
                        icon="pi pi-comment"
                        className="counts-apriori-comment-btn"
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
                        className="counts-apriori-comment-popover"
                    >
                        <InputTextarea
                            value={comment}
                            onChange={handleCommentChange}
                            placeholder="Enter comment"
                            rows={4}
                            className="counts-apriori-comment-textarea"
                        />
                    </OverlayPanel>
                </div>
            );
        };
    };

    const SelectionDropdownCellRenderer = (props) => {
        if (props.node?.rowPinned) {
            return <span>{props.value || ""}</span>;
        }

        const [value, setValue] = useState(props.value || "Weighted Average");

        const options = [
            { label: "Weighted Average", value: "Weighted Average" },
            { label: "Manual Input", value: "Manual Input" },
        ];

        const handleChange = (event) => {
            const nextSelection = event.value;
            setValue(nextSelection);
            recalculateRow(props.node, {
                InitialExpectedUltimateCountsSelection: nextSelection,
            });
            refreshPinnedTotals(props.api);
        };

        return (
            <Dropdown
                value={value}
                options={options}
                onChange={handleChange}
                placeholder="Select"
                className="custom-aggrid-dropdown"
                checkmark={true}
                highlightOnSelect={true}
            />
        );
    };

    const ManualInputCellRenderer = createEditableCommentCellRenderer(
        "ManualInputInitialExpectedUltimateCounts",
        "ManualInputInitialExpectedUltimateCountsComment",
        "Enter manual count",
    );

    const columnDefs = [
        {
            headerName: "Accident Period",
            field: "AccidentPeriod",
            pinned: "left",
            minWidth: 100,
            resizable: true,
            wrapHeaderText: true,
            autoHeaderHeight: true,
            cellRenderer: (params) => {
                if (params.node?.rowPinned) {
                    return "Total";
                }

                return params.value;
            },
        },
        {
            headerName: "Reported Counts DM Ultimate",
            field: "ReportedCountsDMUltimate",
            resizable: true,
            wrapHeaderText: true,
            autoHeaderHeight: true,
            valueFormatter: (params) => numberFormatter.format(params.value || 0),
        },
        {
            headerName: "Weights",
            field: "ReportedCountsWeight",
            resizable: true,
            wrapHeaderText: true,
            autoHeaderHeight: true,
            cellClass: "counts-apriori-editable-cell",
            singleClickEdit: true,
            editable: (params) => !params.node?.rowPinned,
            cellEditor: "agTextCellEditor",
            valueParser: (params) => toNumber(params.newValue),
            valueFormatter: (params) => {
                if (params.node?.rowPinned) return "";
                return numberFormatter.format(params.value || 0);
            },
        },
        {
            headerName: "Closed Counts DM Ultimate",
            field: "ClosedCountsDMUltimate",
            resizable: true,
            wrapHeaderText: true,
            autoHeaderHeight: true,
            valueFormatter: (params) => numberFormatter.format(params.value || 0),
        },
        {
            headerName: "Weights",
            field: "ClosedCountsWeight",
            resizable: true,
            wrapHeaderText: true,
            autoHeaderHeight: true,
            cellClass: "counts-apriori-editable-cell",
            singleClickEdit: true,
            editable: (params) => !params.node?.rowPinned,
            cellEditor: "agTextCellEditor",
            valueParser: (params) => toNumber(params.newValue),
            valueFormatter: (params) => {
                if (params.node?.rowPinned) return "";
                return numberFormatter.format(params.value || 0);
            },
        },
        {
            headerName: "Weighted Average - Initial Expected Ultimate Counts",
            field: "WeightedAverageInitialExpectedUltimateCounts",
            resizable: true,
            wrapHeaderText: true,
            autoHeaderHeight: true,
            valueFormatter: (params) => numberFormatter.format(params.value || 0),
        },
        {
            headerName: "Manual Input - Initial Expected Ultimate Counts",
            field: "ManualInputInitialExpectedUltimateCounts",
            resizable: true,
            wrapHeaderText: true,
            autoHeaderHeight: true,
            cellClass: "counts-apriori-editable-cell",
            cellRenderer: ManualInputCellRenderer,
            valueFormatter: (params) => numberFormatter.format(params.value || 0),
        },
        {
            headerName: "Initial Expected Ultimate Counts - Selection",
            field: "InitialExpectedUltimateCountsSelection",
            minWidth: 220,
            resizable: true,
            wrapHeaderText: true,
            autoHeaderHeight: true,
            cellRenderer: SelectionDropdownCellRenderer,
            valueFormatter: (params) => params.value || "",
        },
        {
            headerName: "Initial Expected Ultimate Counts",
            field: "InitialExpectedUltimateCounts",
            resizable: true,
            wrapHeaderText: true,
            autoHeaderHeight: true,
            valueFormatter: (params) => numberFormatter.format(params.value || 0),
        },
    ];

    const calculateTotals = (data) => {
        let ReportedCountsDMUltimate = 0;
        let ClosedCountsDMUltimate = 0;
        let WeightedAverageInitialExpectedUltimateCounts = 0;
        let ManualInputInitialExpectedUltimateCounts = 0;
        let InitialExpectedUltimateCounts = 0;

        data.forEach((row) => {
            ReportedCountsDMUltimate += toNumber(row.ReportedCountsDMUltimate);
            ClosedCountsDMUltimate += toNumber(row.ClosedCountsDMUltimate);
            WeightedAverageInitialExpectedUltimateCounts += toNumber(
                row.WeightedAverageInitialExpectedUltimateCounts,
            );
            ManualInputInitialExpectedUltimateCounts += toNumber(
                row.ManualInputInitialExpectedUltimateCounts,
            );
            InitialExpectedUltimateCounts += toNumber(row.InitialExpectedUltimateCounts);
        });

        return [
            {
                AccidentPeriod: "Total",
                ReportedCountsDMUltimate,
                ClosedCountsDMUltimate,
                WeightedAverageInitialExpectedUltimateCounts,
                ManualInputInitialExpectedUltimateCounts,
                InitialExpectedUltimateCounts,
                InitialExpectedUltimateCountsSelection: "",
            },
        ];
    };

    const handleCellValueChanged = (params) => {
        if (params.node?.rowPinned) {
            return;
        }

        if (
            params.colDef?.field === "ReportedCountsWeight" ||
            params.colDef?.field === "ClosedCountsWeight"
        ) {
            recalculateRow(params.node);
        }

        refreshPinnedTotals(params.api);
    };

    return (
        <div className="InitialExpectedUltimateCounts-component">
            <GenericAgGrid
                rowData={rowData}
                columnDefs={columnDefs}
                pinnedBottomRowData={calculateTotals(rowData)}
                onCellValueChanged={handleCellValueChanged}
                suppressHorizontalScroll={false}
                pagination={false}
                paginationPageSize={10}
                rowSelection="multiple"
                domLayout="autoHeight"
                defaultColDef={{ resizable: false, sortable: false, filter: false }}
                tooltipShowDelay={500}
                tooltipShowMode={"always"}
                stopEditingWhenCellsLoseFocus={true}
            />
        </div>
    );
};

export default InitialExpectedUltimateCounts;
