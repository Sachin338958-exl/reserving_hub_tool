// src/pages/DataDiagnostic/Triangle/Diagnostic/Diagnostic.jsx
import { useState, useEffect, useRef } from "react";
import { TAB_CONFIG } from "../../../../constants/tabConfig";
import { Button } from "primereact/button";
import "./Diagnostic.scss";
import LdfOptionFloatMenu from "../../../../layout/LdfOptionFloatMenu/LdfOptionFloatMenu";
import LDF_OPTIONS_CONFIG from "../../../../constants/ldfOptionsConfig";
import GenericSingleLayerTabs from "../../../../components/GenericSingleLayerTabs/GenericSingleLayerTabs";

// Simulated API fetch
const fetchTabsFromAPI = async () => {
  return TAB_CONFIG;
};

const Diagnostic = () => {
  const [tabs, setTabs] = useState([]);
  const overlayRef = useRef(null);
  const [ldfValues, setLdfValues] = useState({});

  useEffect(() => {
    const loadTabs = async () => {
      const data = await fetchTabsFromAPI();
      setTabs(data);
    };
    loadTabs();
  }, []);

   
  const handleLdfApply = (data) => {
  };


  return <div className="Diagnostic-component">
    <GenericSingleLayerTabs tabs={tabs} userRole="admin" />
    {/* <LdfOptionFloatMenu /> */}
    {/* Floating Menu Button */}
    <Button
      icon="pi pi-filter"
      className="p-button-rounded p-button-text p-mb-2 float-button"
      onClick={(e) => overlayRef.current.toggle(e)}
    />
    <LdfOptionFloatMenu
      overlayRef={overlayRef}
      config={LDF_OPTIONS_CONFIG}
      value={ldfValues}
      onChange={setLdfValues}
      onApply={handleLdfApply}
    />
  </div>;
};

export default Diagnostic;