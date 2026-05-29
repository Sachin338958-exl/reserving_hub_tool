import {TriangleTable,IncrementAgeToAge,CheckFit,PatternSelection,} from "../Charts";
import { TabView, TabPanel } from "primereact/tabview";
import { Button } from "primereact/button";
import LdfOptionFloatMenu from "../../../layout/LdfOptionFloatMenu/LdfOptionFloatMenu";
import { useEffect, useRef, useState } from "react";
import "./LdfSelectionTabs.scss";


//import { data } from "react-router-dom";

const DROPDOWN_OPTIONS_API = "https://dox7o4zo3n9sn.cloudfront.net/api/dropdown-options";

const getDashboardConfig = () => {
  try {
    const savedConfig = JSON.parse(sessionStorage.getItem("dashboardConfig"));

    return savedConfig && typeof savedConfig === "object" ? savedConfig : {};
  } catch {
    return {};
  }
};

const buildOptions = (items = []) =>
  items.map((item) => ({
    value: item.label,
    label: item.label,
  }));

// this helper function take all the default values for ldf options 
const getDefaultValue = (items = []) => items.find((item) => item.default)?.label || null;

// this helper function generate the options list for floating menu based on the dropdown data from api
const buildLdfOptionsConfig = (dropdownData = {}) => [
  {
    label: "Ceded Type",
    name: "ceded_type_inputs",
    options: buildOptions(dropdownData.ceded_type_inputs),
  },
  {
    label: "Development Period",
    name: "development_periods",
    options: buildOptions(dropdownData.dev_basis_options),
  },
  {
    label: "Triangle Type",
    name: "triangle_types",
    options: buildOptions(dropdownData.triangle_types),
  },
];

//this helper function generate the default selections for floating menu based on the dropdown data from api
const getDefaultSelections = (dropdownData = {}) => ({
  "ceded_type_inputs": getDefaultValue(dropdownData.ceded_type_inputs),
  "development_periods": getDefaultValue(dropdownData.dev_basis_options),
  "triangle_types": getDefaultValue(dropdownData.triangle_types),
});

const normalizeAppliedFilters = (dashboardConfig = {}, ldfSelections = {}) => ({
  triangle_types: ldfSelections.triangle_types || "",
  ceded_type_inputs: ldfSelections.ceded_type_inputs || "",
  development_periods: ldfSelections.development_periods || "",
  uw_units: dashboardConfig.uw_units || "",
  res_classes: dashboardConfig.res_classes || "",
  val_years: dashboardConfig.val_years ?? "",
  val_quaters: dashboardConfig.val_quaters ?? dashboardConfig.val_quarters ?? "",
});

const LdfSelectionTabs = () => {
const overlayRef = useRef(null);
const [ldfDefaultValues, setLdfDefaultValues] = useState({});
const [appliedFilters, setAppliedFilters] = useState({});
const [ldfOptionsConfig, setLdfOptionsConfig] = useState([]);

useEffect(() => {
  let isMounted = true;

  //setup all options for floating menu and default values based on the api response on component mount
  const loadDropdownOptions = async () => {
    try {
      const response = await fetch(DROPDOWN_OPTIONS_API);

      if (!response.ok) {
        throw new Error("Failed to fetch LDF dropdown options");
      }

      const result = await response.json();
      const dropdownData = result?.data || {};

      if (!isMounted) {
        return;
      }

      const defaultSelections = getDefaultSelections(dropdownData);

      setLdfOptionsConfig(buildLdfOptionsConfig(dropdownData));
      setLdfDefaultValues(defaultSelections);
      setAppliedFilters(
        normalizeAppliedFilters(getDashboardConfig(), defaultSelections),
      );
    } catch (fetchError) {
      if (!isMounted) {
        return;
      }

      console.error("Unable to load LDF dropdown options:", fetchError);
      setLdfOptionsConfig([]);
      setLdfDefaultValues({});
      setAppliedFilters(normalizeAppliedFilters(getDashboardConfig(), {}));
    }
  };

  loadDropdownOptions();

  return () => {
    isMounted = false;
  };
}, []);

const handleLdfApply = (data) => {
    const finalPayload = normalizeAppliedFilters(getDashboardConfig(), data);

    setAppliedFilters(finalPayload);
    //console.log("Applied LDF Data:", finalPayload);
  };

console.log("Applied Filters in LdfSelectionTabs:", appliedFilters);

  return (
    <div className="p-m-3 LdfFloatingMenu-container">
      <TabView
        className="tabsGroup"
        //tabBarExtraContent={<GenericOptions options={menuOptions} tooltip="LDF Options" icon="pi pi-filter" />}
      >
        <TabPanel header="Triangle">
          <TriangleTable filterOptions={appliedFilters} />
        </TabPanel>
        <TabPanel header="Increment Age To Age">
          <IncrementAgeToAge filterOptions={appliedFilters} />
        </TabPanel>
        <TabPanel header="Benchmark Upload" disabled></TabPanel>
        <TabPanel header="Pattern Selection">
          <PatternSelection filterOptions={appliedFilters} />
        </TabPanel>
        <TabPanel header="Exponential Decay" disabled></TabPanel>
        <TabPanel header="Check Fit">
          <CheckFit filterOptions={appliedFilters} />
        </TabPanel>
        <TabPanel header="Result Impacts" disabled></TabPanel>
      </TabView>
      {/* Floating Menu Button */}
      <Button
        icon="pi pi-filter"
        className="p-button-rounded p-button-text p-mb-2 float-button"
        onClick={(e) => overlayRef.current.toggle(e)}
      />
      <LdfOptionFloatMenu
        overlayRef={overlayRef}
        config={ldfOptionsConfig}
        value={ldfDefaultValues}
        onChange={setLdfDefaultValues}
        onApply={handleLdfApply}
      />
    </div>
  );
};

export default LdfSelectionTabs;
