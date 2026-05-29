// GenericAgGrid.jsx
import React, { useState, useEffect, useRef } from "react";
import { AgGridReact } from "ag-grid-react";
import "ag-grid-community/styles/ag-theme-alpine.css";
import "./GenericAgGrid.scss";

const GenericAgGrid = ({
  rowData = [],
  columnDefs = [],
  defaultColDef = { resizable: true, sortable: true, filter: true, tooltipField: "", headerTooltip: "" } || {},
  height,
  width,
  rowSelection,
  rowDragManaged = false,
  animateRows = true,
  onRowClicked,
  onCellClicked,
  onGridReady,
  domLayout, // can be 'autoHeight', 'normal'
  frameworkComponents = {},
  getRowStyle,
  getRowClass,
  enableRangeSelection = false,
  singleClickEdit = false,
  onCellValueChanged,
  editType, // fullRow or single
  rowHeight = 40,
  headerHeight = 40,
  rowClassRules = {},
  pagination,
  paginationPageSize,
  paginationAutoPageSize,
  paginationPageSizeSelector = [5, 10, 20, 50, 100],
  tooltipShowDelay = 0,
  suppressHorizontalScroll,
  pinnedBottomRowData = [],
  tooltipShowMode = "whenTruncated",
  stopEditingWhenCellsLoseFocus,
}) => {
  const gridRef = useRef();

  const mergedDefaultColDef = {
    flex: 1,
    minWidth: 120,
    ...defaultColDef,
  };

  const [gridApi, setGridApi] = useState(null);
  const [gridColumnApi, setGridColumnApi] = useState(null);

  const onGridReadyInternal = (params) => {
    setGridApi(params.api);
    setGridColumnApi(params.columnApi);
    if (onGridReady) onGridReady(params);
  };

  return (
    <div className="ag-theme-alpine" style={{ height: height, width: width || "100%" }}>
      <AgGridReact
        ref={gridRef}
        rowData={rowData}
        columnDefs={columnDefs}
        defaultColDef={mergedDefaultColDef}
        rowSelection={rowSelection}
        rowDragManaged={rowDragManaged}
        animateRows={animateRows}
        pagination={pagination}
        paginationAutoPageSize={paginationAutoPageSize}
        paginationPageSize={paginationPageSize}
        paginationPageSizeSelector={paginationPageSizeSelector}
        domLayout={domLayout}
        rowHeight={rowHeight}
        headerHeight={headerHeight}
        enableRangeSelection={enableRangeSelection}
        frameworkComponents={frameworkComponents}
        getRowStyle={getRowStyle}
        getRowClass={getRowClass}
        rowClassRules={rowClassRules}
        onRowClicked={onRowClicked}
        onCellClicked={onCellClicked}
        onCellValueChanged={onCellValueChanged}
        editType={editType}
        singleClickEdit={singleClickEdit}
        onGridReady={onGridReadyInternal}
        suppressHorizontalScroll={suppressHorizontalScroll}
        pinnedBottomRowData={pinnedBottomRowData}
        tooltipShowDelay={tooltipShowDelay}
        tooltipShowMode={tooltipShowMode}
        // ✅ Key property
        stopEditingWhenCellsLoseFocus={stopEditingWhenCellsLoseFocus}
      />
    </div>
  );
};

export default GenericAgGrid;