
// /**
//  * ValuationsModule Page Component
//  * Main page for valuations module
//  */
// src/pages/ValuationsModule/ValuationsModule.jsx
import React, { useState } from "react";
import GenericTabs from "../../components/GenericTabs/GenericTabs";
import { tabConfig } from "../../constants/tabConfigVM";
import "./ValuationsModule.scss";

const ValuationsModule = () => {
  // Controls the shared table/chart mode consumed by GenericTabs children.
  const [toggleState, setToggleState] = useState("Table");

  const [activePath, setActivePath] = useState({
    level0: "Summary",
  });

  // Reserved for analytics/event hooks when module tab changes.
  const handleTabClick = ({ tab, index, level }) => {};

  return (
    <div className="ValuationsModule-component">
      <GenericTabs
        tabs={tabConfig}
        activePath={activePath}
        setActivePath={setActivePath}
        defaultActiveIndex={0}
        onTabChange={handleTabClick}
        toggleState={toggleState} // pass toggle state
        setToggleState={setToggleState} // pass setter
      />
    </div>
  );
};

export default ValuationsModule;
