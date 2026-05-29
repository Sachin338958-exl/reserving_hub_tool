import React, { useRef, useState } from "react";
import { Button } from "primereact/button";
import { Dialog } from "primereact/dialog";
import PatternSelectionTable from "./patternSelectionTable";
import EditAverages from "./EditAverages/editAverages";
import TriangleTable from "../Triangle/TriangleTable";
import IncrementAgeToAgeTable from "../IncrementAgeToAge/IncrementAgeToAgeTable";
import IMAGE_AVERAGE_OPTIONS from "../../../../constants/selectedAvgSnapshot";
import CurveFitting from "./Curve Fitting/curveFitting";

function PatternSelection({ filterOptions = {} }) {

  const [showIncrementAgeToAgeTable, setShowIncrementAgeToAgeTable] = useState(false);
  const [showEditAveragesDialog, setShowEditAveragesDialog] = useState(false);
  const [showCurveFittingDialog, setShowCurveFittingDialog] = useState(false);
  const tableRef = useRef(null);

  const [selectedAvgMetrics, setSelectedAvgMetrics] = useState(() =>
    IMAGE_AVERAGE_OPTIONS.filter(
      (item) => item.selected || item.excludeHiLow,
    ).map(({ key, display, selected, excludeHiLow }) => ({
      key,
      display,
      selected,
      excludeHiLow,
    })),
  );

  // const handleSelectedAvgChange = (selectedMetrics) => {
  //   setSelectedAvgMetrics(selectedMetrics);
  //   console.log(
  //     "patternSelection getting Selected Average Metrics:",
  //     selectedMetrics,
  //   );
  // };

  return (
    <div className="flex flex-column gap-4">
      <div className="flex flex-row align-items-center gap-2 child-1">
        <Button
          icon="pi pi-sync"
          className="p-button-rounded p-button-text p-button-sm"
          onClick={() => setShowIncrementAgeToAgeTable((prev) => !prev)}
          aria-label={
            showIncrementAgeToAgeTable
              ? "Switch to Triangle Table"
              : "Switch to Age To Age Table"
          }
          tooltip={
            showIncrementAgeToAgeTable
              ? "Switch to Triangle Table"
              : "Switch to Age To Age Table"
          }
          tooltipOptions={{ position: "left" }}
        />
      </div>

      <div>
        {showIncrementAgeToAgeTable ? (
          <IncrementAgeToAgeTable filterOptions={filterOptions} />
        ) : (
          <TriangleTable filterOptions={filterOptions} />
        )}
      </div>
      <div>
        <PatternSelectionTable
          ref={tableRef}
          filterOptions={filterOptions}
          selectedAvgMetrics={selectedAvgMetrics}
        />
      </div>

      <Dialog
        header="Edit Averages"
        visible={showEditAveragesDialog}
        style={{ width: "55vw", minWidth: "520px" }}
        contentStyle={{
          backgroundColor: "#fff",
          color: "#000",
          textAlign: "center",
          padding: "1rem",
        }}
        headerStyle={{ justifyContent: "center", textAlign: "center" }}
        modal
        onHide={() => setShowEditAveragesDialog(false)}
      >
        <EditAverages
          selectedAvgMetrics={selectedAvgMetrics}
          filterOptions={filterOptions} 
          onSelectionChange={setSelectedAvgMetrics}
        />
      </Dialog>

      <Dialog
        header="Curve Fitting"
        visible={showCurveFittingDialog}
        style={{minWidth: "1000px" ,minHeight: "600px"}}
        contentStyle={{
          backgroundColor: "#fff",
          color: "#000",
          textAlign: "center",
          padding: "1rem",
        }}
        headerStyle={{ justifyContent: "center", textAlign: "center" }}
        modal
        onHide={() => setShowCurveFittingDialog(false)}
      >
        <CurveFitting />
      </Dialog>

      <div className="flex flex-row gap-2 mr-2 child-2">
        {/* <Button label="Smooth" className="p-button-sm" /> */}
        <Button
          label="Reset Selected"
          className="p-button-sm"
          onClick={() => tableRef.current?.resetTable()}
        />
        <Button
          label="Edit Averages"
          className="p-button-sm"
          onClick={() => setShowEditAveragesDialog(true)}
        />
        <Button 
          label="Curve Fitting" 
          className="p-button-sm"
          onClick={() => setShowCurveFittingDialog(true)}
       />
        <Button
          label="Save & Apply"
          className="p-button-sm"
          style={{ marginLeft: "auto" }}
        />
      </div>
    </div>
  );
}

export default PatternSelection;
