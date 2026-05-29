// src/components/TabsWithFloatingMenu.jsx
import React, { useState, useRef } from "react";
import { TabView, TabPanel } from "primereact/tabview";
import { Button } from "primereact/button";

import Losses from "../Triangle/RawData/Losses/Losses";
import Premiums from "../Triangle/RawData/Premiums/Premiums";
import Exposures from "../Triangle/RawData/Exposures/Exposures";
import ClaimCount from "../Triangle/RawData/ClaimCount/ClaimCount";
import ManualInputs from "../Triangle/RawData/ManualInputs/ManualInputs";

import "./TabsWithFloatingMenu.scss";
import FloatingMenu from "../../../layout/FloatingMenu/FloatingMenu";
import { LOSSES_TRIANGLE_RAW_DATA_OPTIONS, PREMIUMS_TRIANGLE_RAW_DATA_OPTIONS, EXPOSURES_TRIANGLE_RAW_DATA_OPTIONS, CLAIM_COUNT_TRIANGLE_RAW_DATA_OPTIONS, MANUAL_INPUTS_TRIANGLE_RAW_DATA_OPTIONS } from "../../../constants/triangleRawDataOptions";
import FloatingAutoMenu from "../../../layout/FloatingAutoMenu/FloatingAutoMenu";
import { SelectButton } from 'primereact/selectbutton';
import { Tooltip } from "primereact/tooltip";

const TabsWithFloatingMenu = () => {
  const [selectedTriangleTypes, setSelectedTriangleTypes] = useState([]);
  const [selectedOptions, setSelectedOptions] = useState({
    dropdown: null,        // e.g. "earned exposure"
    checkbox: []           // e.g. ["incremental"]
  });
  const overlayRef = useRef(null);

  const [activeIndex, setActiveIndex] = useState(0);

  const getDropdownOptions = (index) => {
    switch (index) {
      case 0:
        return LOSSES_TRIANGLE_RAW_DATA_OPTIONS;
      case 1:
        return PREMIUMS_TRIANGLE_RAW_DATA_OPTIONS;
      case 2:
        return EXPOSURES_TRIANGLE_RAW_DATA_OPTIONS;
      case 3:
        return CLAIM_COUNT_TRIANGLE_RAW_DATA_OPTIONS;
      case 4:
        return MANUAL_INPUTS_TRIANGLE_RAW_DATA_OPTIONS; // Manual Inputs has no dropdown
      default:
        return {};
    }
  };

  const incDecOptions = [
    { label: "Inc", value: "incremental", tooltip: " Incremental" },
    { label: "Cum", value: "cumulative", tooltip: " Cumulative" }
  ];

  const [incDecType, setIncDecType] = useState("incremental");
  const onTabChange = (e) => {
    setActiveIndex(e.index);

    setIncDecType("incremental"); // reset UI

    setSelectedOptions((prev) => ({
      ...prev,
      checkbox: ["incremental"]
    }));
  };

  const itemTemplate = (option) => {
    return (
      <span
        className={`inc-dec-btn inc-dec-${option.value}`}
        data-pr-tooltip={option.tooltip}
        data-pr-position="bottom"
      >
        {option.label}
      </span>
    );
  };

  return (
    <div className="p-m-3 TabsFloatingMenu-container">
      {/* <GenericTabs tabs={TAB_CONFIG} extraProps={sharedData} /> */}
      {/* TabView */}
      <TabView className="tabsGroup" activeIndex={activeIndex} onTabChange={onTabChange}>
        <TabPanel header="Losses">
          <Losses selectedTriangleTypes={selectedTriangleTypes} activeIndex={activeIndex} dropdownOptions={LOSSES_TRIANGLE_RAW_DATA_OPTIONS} selectedOptions={selectedOptions} setSelectedOptions={setSelectedOptions} />
        </TabPanel>
        <TabPanel header="Premiums">
          <Premiums selectedTriangleTypes={selectedTriangleTypes} activeIndex={activeIndex} dropdownOptions={PREMIUMS_TRIANGLE_RAW_DATA_OPTIONS} selectedOptions={selectedOptions} setSelectedOptions={setSelectedOptions} />
        </TabPanel>
        <TabPanel header="Exposures" >
          <Exposures selectedTriangleTypes={selectedTriangleTypes} activeIndex={activeIndex} dropdownOptions={EXPOSURES_TRIANGLE_RAW_DATA_OPTIONS} selectedOptions={selectedOptions} setSelectedOptions={setSelectedOptions} />
        </TabPanel>
        <TabPanel header="Claim Count">
          <ClaimCount selectedTriangleTypes={selectedTriangleTypes} activeIndex={activeIndex} dropdownOptions={CLAIM_COUNT_TRIANGLE_RAW_DATA_OPTIONS} selectedOptions={selectedOptions} setSelectedOptions={setSelectedOptions} />
        </TabPanel>
        <TabPanel header="Manual Inputs">
          <ManualInputs selectedTriangleTypes={selectedTriangleTypes} activeIndex={activeIndex} dropdownOptions={{}} selectedOptions={selectedOptions} setSelectedOptions={setSelectedOptions} />
        </TabPanel>
      </TabView>

      {/* Floating Menu Button */}
      {/* <Button
        icon="pi pi-ellipsis-v"
        className="p-button-rounded p-button-text p-mb-2 float-button"
        onClick={(e) => overlayRef.current.toggle(e)}
      /> */}
      {/* <FloatingMenu
        overlayRef={overlayRef}
        selectedTriangleTypes={selectedTriangleTypes}
        setSelectedTriangleTypes={setSelectedTriangleTypes}
        selectedOptions={selectedOptions}
        setSelectedOptions={setSelectedOptions}
        activeIndex={activeIndex}
        dropdownOptions={getDropdownOptions(activeIndex)} // ✅ pass options based on active tab
      /> */}

      <div className="toggle-inc-dec-buttons">
        <Tooltip target=".inc-dec-btn" />
        <SelectButton
          itemTemplate={itemTemplate}
          value={incDecType}
          options={incDecOptions}
          onChange={(e) => {
            // ❌ PrimeReact sends null when clicking same selected button
            if (!e.value) return;  // ✅ prevent deselection
            setIncDecType(e.value);

            setSelectedOptions((prev) => ({
              ...prev,
              checkbox: [e.value] // 👈 store selection centrally
            }));
          }}
        />
      </div>
      <div className="floating-auto-menu">
        <FloatingAutoMenu

          setSelectedOptions={setSelectedOptions}
          activeIndex={activeIndex}
          dropdownOptions={getDropdownOptions(activeIndex)} // ✅ pass options based on active tab
        />
      </div>

      <Button
        icon={
          selectedTriangleTypes.includes("chart")
            ? "pi pi-table"
            : "pi pi-chart-bar"
        }
        className="p-button-rounded p-button-text p-mb-2 toggleTableChart"
        onClick={() => {
          setSelectedTriangleTypes((prev) =>
            prev.includes("chart")
              ? prev.filter((type) => type !== "chart")
              : [...prev, "chart"],
          );
        }}
        tooltip={
          selectedTriangleTypes.includes("chart") ? "Show Table" : "Show Chart"
        }
      />
    </div>
  );
};

export default TabsWithFloatingMenu;
