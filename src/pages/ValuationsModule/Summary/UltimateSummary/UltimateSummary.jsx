import { useEffect, useState } from "react";
import "./UltimateSummary.scss";
import { Dropdown } from "primereact/dropdown";
import { Checkbox } from "primereact/checkbox";
import ALAE from "./ALAE/ALAE";
import Counts from "./Counts/Counts";
import ActuarySelection from "./ActuarySelection/ActuarySelection";
import MachineRecommendation from "./MachineRecommendation/MachineRecommendation";
import { Dialog } from "primereact/dialog";
import { Button } from "primereact/button";

const ultimateSummaryOptions = [
  { label: "Summary Type", value: "Summary" },
  { label: "Losses", value: "Losses", disabled: true },
  { label: "ALAE", value: "ALAE" },
  { label: "Counts", value: "Counts" },
  { label: "Losses + ALAE", value: "Losses+ALAE", disabled: true },
];

const UltimateSummary = ({ tab, index, level }) => {
  // Summary presentation mode + section type controls.
  const [summaryType, setSummaryType] = useState("Summary");
  const [mode, setMode] = useState("Actuary");
  const [checked, setChecked] = useState(false);
  const [visible, setVisible] = useState(false);
  const [position, setPosition] = useState("center");

  const [dataFileName, setDataFileName] = useState("actuaryRowData.json");

  const handleYes = () => {
    setDataFileName("machineRowData.json");
    setChecked(true); // check checkbox
    setVisible(false); // close dialog

    // your logic here
  };

  const handleNo = () => {
    setDataFileName("actuaryRowData.json");
    setChecked(false); // uncheck checkbox
    setVisible(false);
  };

  const footerContent = (
    <div>
      <Button label="No" icon="pi pi-times" onClick={handleNo} />
      <Button label="Yes" icon="pi pi-check" onClick={handleYes} autoFocus />
    </div>
  );

  const show = (position) => {
    setPosition(position);
    setVisible(true);
  };

  const handleCheckboxChange = (e) => {
    // Checkbox gates confirmation dialog before machine-estimate acknowledgement.
    setChecked(e.checked);

    if (e.checked) {
      setVisible(true); // show popup when checked
    } else {
      setDataFileName("actuaryRowData.json");
      setVisible(false); // hide popup when unchecked
    }
  };

  const handleMachineData = () => {
    setDataFileName("machineRowData.json");
    setMode("Machine");
  };

  const handleActuaryData = () => {
    setMode("Actuary");
    setDataFileName("actuaryRowData.json");
  };

  useEffect(() => {}, []);

  return (
    <>
      <div className="UltimateSummary-component py-4">
        {/* Dropdown */}
        <div className="card flex justify-content-center">
          <Dropdown
            invalid
            value={summaryType}
            onChange={(e) => setSummaryType(e.value)}
            options={ultimateSummaryOptions}
            optionLabel="label"
            optionDisabled="disabled"
            placeholder=" --Select-- "
            className="w-full md:w-14rem"
          />
        </div>
        {/* Toggle */}
        <div className="toggle-container">
          <button
            className={`toggle-btn ${mode === "Actuary" ? "active" : ""}`}
            onClick={handleActuaryData}
          >
            Actuary Selection
          </button>

          <button
            className={`toggle-btn ${mode === "Machine" ? "active" : ""}`}
            onClick={handleMachineData}
          >
            Machine Recommendation
          </button>
        </div>
        {/*Checkbox */}

        <div className="card flex align-items-center">
          <Checkbox
            inputId="machineRecommendation"
            checked={checked}
            onChange={handleCheckboxChange}
            invalid={!checked}
          />
          <label htmlFor="machineRecommendation" className="ml-2">
            Select Machine Recommendation
          </label>
        </div>
        <Dialog
          showHeader={false}
          visible={visible}
          position={position}
          style={{ width: "328px", minHeight: "73px" }}
          onHide={() => {
            if (!visible) return;
            setVisible(false);
          }}
          footer={footerContent}
          draggable={false}
          resizable={false}
        >
          <p style={{ fontWeight: "bold", margin: 0 }}>
            Are you sure you want to select the Machine Estimate figures?
          </p>
        </Dialog>
      </div>
      {/* Render one summary grid at a time based on current type + mode toggle. */}
      {summaryType === "Summary" && mode === "Actuary" && (
        <ActuarySelection
          dataFileName={dataFileName}
          totalLossRatio="77.2%"
          accidentPeriodMinWidth={100}
        />
      )}
      {summaryType === "Summary" && mode === "Machine" && (
        <MachineRecommendation
          dataFileName={dataFileName}
          totalLossRatio="77.8%"
          accidentPeriodMinWidth={100}
        />
      )}
      {/* {setSummaryType === "Losses" && <Settings />} */}
      {summaryType === "ALAE" && <ALAE />}
      {summaryType === "Counts" && <Counts />}
      {/* {setSummaryType === "Losses+ALAE" && <Help />}  */}
    </>
  );
};

export default UltimateSummary;
