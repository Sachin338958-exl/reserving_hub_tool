import { Button } from "primereact/button";
import MetricGrid from "./avgTable";
import SelectedMetricGrid from "./selectedMetricGrid";
import React, { useState } from "react";

export default function CurveFitting() {
  const [selectedAvgMetric, setSelectedAvgMetric] = useState(null);

  const handleMetricSelect = (metric) => {
    setSelectedAvgMetric(metric);
    console.log("Parent received selected Avg:", metric);
  };

  const handaleUpdateCurves = () => {
    console.log("Updating curves with selected Avg Metric:", selectedAvgMetric);
    // Implement your curve updating logic here based on the selectedAvgMetric
  };

  const handaleSaveApply = () => {
    console.log("Saving and applying selected Avg Metric:", selectedAvgMetric);
    // Implement your save and apply logic here based on the selectedAvgMetric
  };

  return (
    <div className="flex flex-column align-items-center gap-4">
    
        <MetricGrid onMetricSelect={handleMetricSelect} />
        <SelectedMetricGrid data={selectedAvgMetric} />
      
      

      {/* <p>This is the Curve Fitting page.</p> */}
      <div className="flex flex-row gap-2">
        <Button
          label="Update Curves"
          className="p-button-sm"
          onClick={handaleUpdateCurves}
        />
        <Button
          label="Save & Apply"
          className="p-button-sm"
          onClick={handaleSaveApply}
        />
      </div>
    </div>
  );
}
