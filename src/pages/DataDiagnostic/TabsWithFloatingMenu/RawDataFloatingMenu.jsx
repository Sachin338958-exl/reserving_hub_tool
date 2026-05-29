// src/components/TabsWithFloatingMenu.jsx
import React, { useState, useRef, useEffect } from "react";
import { TabView, TabPanel } from "primereact/tabview";
import { Button } from "primereact/button";

import Losses from "../Triangle/RawData/Losses/Losses";
import Premiums from "../Triangle/RawData/Premiums/Premiums";
import Exposures from "../Triangle/RawData/Exposures/Exposures";
import ClaimCount from "../Triangle/RawData/ClaimCount/ClaimCount";

import "./RawDataFloatingMenu.scss";
import FloatingMenu from "../../../layout/FloatingMenu/FloatingMenu";
import TriangleRawOptions from "../Triangle/RawData/DropDownOptions/TriangleRawOptions";

const RawDataFloatingMenu = () => {
  const [selectedTriangleTypes, setSelectedTriangleTypes] = useState([]);
  const [activeTabIndex, setActiveTabIndex] = useState(0);
  const [dropdownValue, setDropdownValue] = useState(null);
  const overlayRef = useRef(null);

  return (
    <div className="p-m-3 TabsFloatingMenu-container">
      {/* TabView */}
      <TabView
        className="tabsGroup"
        activeIndex={activeTabIndex}
        onTabChange={(e) => {
          setActiveTabIndex(e.index);
          setDropdownValue(null);
        }}
      >
        <TabPanel header="Losses">
          <Losses />
        </TabPanel>
        <TabPanel header="Premiums">
          <Premiums />
        </TabPanel>
        <TabPanel header="Exposures">
          <Exposures />
        </TabPanel>
        <TabPanel header="Claim Count">
          <ClaimCount />
        </TabPanel>
        <TabPanel header="Manual Inputs">
          <div>Content for Manual Inputs</div>
        </TabPanel>
      </TabView>

      {/* Dropdown for tab-specific options - now at top left */}

      <TriangleRawOptions
        activeTabIndex={activeTabIndex}
        dropdownValue={dropdownValue}
        setDropdownValue={setDropdownValue}
      />
      {/* Floating Menu Button */}
      <Button
        icon="pi pi-ellipsis-v"
        className="p-button-rounded p-button-text p-mb-2 float-button"
        onClick={(e) => overlayRef.current.toggle(e)}
      />

      <FloatingMenu
        overlayRef={overlayRef}
        selectedTriangleTypes={selectedTriangleTypes}
        setSelectedTriangleTypes={setSelectedTriangleTypes}
      />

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

export default RawDataFloatingMenu;
