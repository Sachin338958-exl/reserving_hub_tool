// src/components/GenericLayerTabs/GenericLayerTabs.jsx
import React, { useEffect, useState } from "react";
import { TabView, TabPanel } from "primereact/tabview";
import { Dropdown } from "primereact/dropdown";

import "./GenericLayerTabs.scss";

const GenericLayerTabs = ({
  tabs,
  defaultActiveIndex = 0,
  onTabChange: parentTabChange,
  level = 0,
  toggleState,
  setToggleState,
}) => {

  // 🔹 Helper function to find first enabled tab
  const findFirstEnabledTab = (tabs) => {
    for (let i = 0; i < tabs.length; i++) {
      if (!tabs[i].disabled) return i;
    }
    return 0; // fallback if all tabs are disabled
  };

  // 🔹 State for active tab
  const [activeIndex, setActiveIndex] = useState(defaultActiveIndex);
  // 🔹 State for dropdown value (if needed)
  const [dropdownValue, setDropdownValue] = useState(
    tabs.find((t) => t.hasDropdown)?.dropdownOptions?.[0]?.value || null
  );

  // 🔹 Initialize activeIndex to first enabled tab if default is disabled
  useEffect(() => {
    const firstEnabledIndex = findFirstEnabledTab(tabs);
    setActiveIndex(
      tabs[defaultActiveIndex]?.disabled ? firstEnabledIndex : defaultActiveIndex
    );
  }, [defaultActiveIndex, tabs]);


  const handleTabChange = (e, tab, index) => {
    // 🔹 Skip disabled tabs
    if (tab.disabled) {
      const nextEnabled = findFirstEnabledTab(tabs.slice(index + 1));
      setActiveIndex(index + nextEnabled + 1);
      if (parentTabChange) {
        parentTabChange({
          tab: tabs[index + nextEnabled + 1],
          index: index + nextEnabled + 1,
          level,
        });
      }
      return;
    }

    setActiveIndex(e.index);
    if (parentTabChange) {
      parentTabChange({ tab, index, level });
    }
  };



  const onDropdownChange = (e, tab) => {
    setDropdownValue(e.value);

    // Find the tab index corresponding to this dropdown value
    const selectedIndex = tabs.findIndex(t => t.value === e.value || t.label === e.value);

    if (selectedIndex === -1) return; // safety

    setActiveIndex(selectedIndex);

    if (parentTabChange) {
      parentTabChange({
        tab: tabs[selectedIndex],
        index: selectedIndex,
        level,
      });
    }
  };

  return (
    <TabView
      activeIndex={activeIndex}
      onTabChange={(e) => handleTabChange(e, tabs[e.index], e.index)}
      className="GenericLayerTabs-component"
      scrollable
    >
      {tabs.map((tab, index) => (
        <TabPanel
          header={tab.label}
          key={index}
          disabled={tab.disabled} // 🔹 Disable tab dynamically
        >
          {/* 🔹 Render Toggle Button if hasToggle is true */}
          {tab.hasToggle && setToggleState && (
            <div className='toggle-button-wrapper'>
              <button
                type="button"
                className={`p-button-rounded p-button-text p-mb-2  toggleButton level-${level}`}
                onClick={() =>
                  setToggleState(toggleState === "Table" ? "Chart" : "Table")
                }
              >
                <i
                  className={
                    toggleState === "Table" ? "pi pi-chart-bar" : "pi pi-table"
                  }
                ></i>
              </button>
            </div>
          )}

          {tab.hasDropdown && (
            <div className="dropdown-wrapper">
              {/* Render your dropdown here, e.g., using PrimeReact Dropdown */}
              <Dropdown
                value={dropdownValue}
                options={tab.dropdownOptions}
                onChange={(e) => onDropdownChange(e, tab)} // pass current tab
                className="custom-aggrid-dropdown"
              />
            </div>
          )}

          {tab.children ? (
            <GenericLayerTabs
              tabs={tab.children}
              toggleState={toggleState}
              setToggleState={setToggleState}
            />
          ) : tab.component ? (
            toggleState === "Table" || !tab.hasToggle ? (
              <tab.component />
            ) : (
              <div className="chart-placeholder">Chart View Placeholder</div>
            )
          ) : (
            <div>No Component Found</div>
          )}
        </TabPanel>
      ))}
    </TabView>
  );
};

export default GenericLayerTabs;