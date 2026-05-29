// src/components/GenericTabs/GenericTabs.jsx
import React from "react";
import { TabView, TabPanel } from "primereact/tabview";
import "./GenericTabs.scss";

const GenericTabs = ({
  tabs,
  level = 0,
  toggleState,
  setToggleState,
  activePath,
  setActivePath,
  onTabChange: parentTabChange,
}) => {

  // 🔹 Find first enabled tab (safety fallback)
  const findFirstEnabledTab = (tabs) => {
    for (let i = 0; i < tabs.length; i++) {
      if (!tabs[i].disabled) return i;
    }
    return 0;
  };

  // ✅ Derive activeIndex ONLY from activePath (single source of truth)
  const getActiveIndexFromPath = () => {
    const labelFromPath = activePath?.[`level${level}`];

    const index = tabs.findIndex(
      (tab) => tab.label === labelFromPath && !tab.disabled
    );

    if (index >= 0) return index;

    // ✅ fallback if path is missing or invalid
    return findFirstEnabledTab(tabs);
  };

  const activeIndex = getActiveIndexFromPath();

  return (
    <TabView
      activeIndex={activeIndex}
      onTabChange={(e) => {
        const selectedTab = tabs[e.index];

        setActivePath((prev) => {
          const next = {};

          // ✅ keep only parent levels
          Object.keys(prev || {}).forEach((key) => {
            const keyLevel = Number(key.replace("level", ""));
            if (keyLevel < level) {
              next[key] = prev[key];
            }
          });

          // ✅ set current level
          next[`level${level}`] = selectedTab.label;

          return next;
        });

        if (parentTabChange) {
          parentTabChange({
            tab: selectedTab,
            index: e.index,
            level,
          });
        }
      }}
      className="GenericTabs-component"
      scrollable
    >
      {tabs.map((tab, index) => (
        <TabPanel
          key={tab.label}
          header={tab.label}
          disabled={tab.disabled}
        >
          {/* 🔹 Toggle (Table / Chart) */}
          {tab.hasToggle && setToggleState && (
            <div className="toggle-button-wrapper">
              <button
                type="button"
                className={`p-button-rounded p-button-text toggleButton level-${level}`}
                onClick={() =>
                  setToggleState(toggleState === "Table" ? "Chart" : "Table")
                }
              >
                <i
                  className={
                    toggleState === "Table"
                      ? "pi pi-chart-bar"
                      : "pi pi-table"
                  }
                />
              </button>
            </div>
          )}

          {/* 🔹 Nested tabs or component */}
          {tab.children ? (
            <GenericTabs
              tabs={tab.children}
              level={level + 1}
              activePath={activePath}
              setActivePath={setActivePath}
              toggleState={toggleState}
              setToggleState={setToggleState}
              onTabChange={parentTabChange}
            />
          ) : tab.component ? (
            tab.renderToggleInComponent ? (
              <tab.component
                tab={tab}
                index={index}
                level={level}
                toggleState={toggleState}
                setToggleState={setToggleState}
                setActivePath={setActivePath}
              />
            ) : toggleState === "Table" || !tab.hasToggle ? (
              <tab.component
                tab={tab}
                index={index}
                level={level}
                toggleState={toggleState}
                setToggleState={setToggleState}
                setActivePath={setActivePath}   // ✅ allows navigation from leaf
              />
            ) : (
              <div className="chart-placeholder">
                Chart View Placeholder
              </div>
            )
          ) : (
            <div>No Component Found</div>
          )}
        </TabPanel>
      ))}
    </TabView>
  );
};

export default GenericTabs;