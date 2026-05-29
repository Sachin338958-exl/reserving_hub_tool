import { useEffect, useState } from "react";
import { useDashboard } from "../DashboardContext/DashboardContext";
import { useNavigate } from "react-router-dom";

import { Dropdown } from "primereact/dropdown";
import { Button } from "primereact/button";
import { MultiSelect } from "primereact/multiselect";
import { Dialog } from "primereact/dialog";

import { fetchLocalJsonDynamic, get } from "../../../services/api";
import { API_URLS } from "../../../constants/api-urls";
import ALAE from "../../ValuationsModule/Summary/UltimateSummary/ALAE/ALAE";
import Counts from "../../ValuationsModule/Summary/UltimateSummary/Counts/Counts";
import ActuarySelection from "../../ValuationsModule/Summary/UltimateSummary/ActuarySelection/ActuarySelection";
import MachineRecommendation from "../../ValuationsModule/Summary/UltimateSummary/MachineRecommendation/MachineRecommendation";

import "primeflex/primeflex.css";
import "./DashboardContent.scss";

const ultimateSummaryOptions = [
  { label: "Summary Type", value: "Summary" },
  { label: "Losses", value: "Losses", disabled: true },
  { label: "ALAE", value: "ALAE" },
  { label: "Counts", value: "Counts" },
  { label: "Losses + ALAE", value: "Losses+ALAE", disabled: true },
];

const DashboardContent = () => {
  const { updateConfig } = useDashboard();
  const navigate = useNavigate();
  const [uwOptions, setUwOptions] = useState([]);
  const [revisionOptions, setRevisionOptions] = useState([]);
  const [lossOptions, setLossOptions] = useState([]);
  const [valuationQuartersOptions, setValuationQuartersOptions] = useState([]);
  const [valuationYearOptions, setValuationYearOptions] = useState([]);
  const [showFiltersPopup, setShowFiltersPopup] = useState(true);
  const [summaryType, setSummaryType] = useState("Summary");
  const [mode, setMode] = useState("Actuary");
  const [isFiltersLoading, setIsFiltersLoading] = useState(false);
  const [hasMountedSummary, setHasMountedSummary] = useState(true);
  const [actuaryTableData, setActuaryTableData] = useState([]);
  const [machineTableData, setMachineTableData] = useState([]);

  const [form, setForm] = useState({
    uw_units: null,
    res_classes: null,
    lossType: null,
    val_quaters: null,
    val_years: null,
  });

  const getDefaultOptionValue = (options) => {
    if (!Array.isArray(options) || options.length === 0) return null;

    const first = options[0];

    // PrimeReact supports grouped options via { label, items: [] }.
    if (first && typeof first === "object" && Array.isArray(first.items) && first.items.length > 0) {
      const item = first.items[0];
      return item?.value ?? item;
    }

    if (first && typeof first === "object") {
      return first.value ?? first;
    }

    return first;
  };

  // Maps API payload into dropdown options and sets defaults only once per field.
  const applyFilterData = (filtersData) => {
    const uwUnits = filtersData?.uw_units || [];
    const revisionClasses = filtersData?.res_classes || [];
    const lossTypes = ["Attritional", "CAT", "Large"];
    const valuationQuarters = filtersData?.val_quarters || [];
    const valuationYears = filtersData?.val_years || [];

    setUwOptions(uwUnits);
    setRevisionOptions(revisionClasses);
    setLossOptions(lossTypes);
    setValuationQuartersOptions(valuationQuarters);
    setValuationYearOptions(valuationYears);

    setForm((prev) => ({
      ...prev,
      uw_units: prev.uw_units ?? getDefaultOptionValue(uwUnits),
      res_classes: prev.res_classes ?? getDefaultOptionValue(revisionClasses),
      lossType: prev.lossType ?? getDefaultOptionValue(lossTypes),
      val_quaters: prev.val_quaters ?? getDefaultOptionValue(valuationQuarters),
      val_years: prev.val_years ?? getDefaultOptionValue(valuationYears),
    }));
  };

  useEffect(() => {
    // Initial hydration: fetch filters and restore last submitted selection from session.
    loadData();
    prefetchSummaryTables();

    const saved = sessionStorage.getItem("dashboardConfig");
    if (saved) {
      const parsed = JSON.parse(saved);
      setForm(parsed);
      updateConfig(parsed); // restore context too
    }
  }, []);

  const prefetchSummaryTables = async () => {
    try {
      // Warm both summary datasets in parallel so table render after dialog close is instant.
      const [actuaryData, machineData] = await Promise.all([
        fetchLocalJsonDynamic("dashboardActuaryRowData.json"),
        fetchLocalJsonDynamic("dashboardMachineRowData.json"),
      ]);

      if (Array.isArray(actuaryData)) {
        setActuaryTableData(actuaryData);
      }

      if (Array.isArray(machineData)) {
        setMachineTableData(machineData);
      }
    } catch (error) {
      console.error("Error prefetching summary tables:", error);
    }
  };

  useEffect(() => {
    // Delay mounting summary widgets until filters dialog is closed at least once.
    if (!showFiltersPopup) {
      setHasMountedSummary(true);
    }
  }, [showFiltersPopup]);

  const handleSubmit = () => {
    if (
      form.uw_units === null ||
      form.res_classes === null ||
      form.lossType === null ||
      form.val_quaters === null ||
      form.val_years === null // ✅ fixed
    ) {
      alert("Please select all fields");
      return;
    }

    updateConfig(form);
    // Persist filters so user returns to the same configuration after refresh.
    sessionStorage.setItem("dashboardConfig", JSON.stringify(form));
    navigate("/Summary/valuation");
  };

  const loadData = async () => {
    setIsFiltersLoading(true);
    try {
      // Fetch dashboard filter metadata from API.
      const dataAPI = await get(API_URLS.SUMMARY_FILTERS, {
        timeoutMs: 10000,
        dedupe: true,
      });

      if (dataAPI?.data) {
        applyFilterData(dataAPI.data);
      }
    } catch (err) {
      console.error("Error loading data:", err);
    } finally {
      setIsFiltersLoading(false);
    }
  };

  return (
    <div className="dashboard-form-container">
      <div className="subHeader px-5 flex justify-content-between align-items-center w-full">
        <div className="open-popup-wrapper flex justify-content-start align-items-center">
          <Button
            label="Profile Filters"
            icon="pi pi-sliders-h"
            className="open-popup-btn"
            onClick={() => setShowFiltersPopup(true)}
          />
        </div>
        <div className="toggle-container ml-auto">
          <button
            className={`toggle-btn ${mode === "Actuary" ? "active" : ""}`}
            onClick={() => setMode("Actuary")}
          >
            Actuary Selection
          </button>
          <button
            className={`toggle-btn ${mode === "Machine" ? "active" : ""}`}
            onClick={() => setMode("Machine")}
          >
            Machine Recommendation
          </button>
        </div>
      </div>

      {/* <div className="card flex justify-content-center">
        <Dropdown
          value={summaryType}
          onChange={(e) => setSummaryType(e.value)}
          options={ultimateSummaryOptions}
          optionLabel="label"
          optionDisabled="disabled"
          placeholder=" --Select-- "
          className="w-full md:w-14rem"
        />
      </div> */}

      {hasMountedSummary && (
        <div className="summaryMainPage-component">
          {summaryType === "Summary" && mode === "Actuary" && (
            <ActuarySelection
              dataFileName="dashboardActuaryRowData.json"
              totalLossRatio="77.2%"
              accidentPeriodMinWidth={120}
              initialData={actuaryTableData}
            />
          )}
          {summaryType === "Summary" && mode === "Machine" && (
            <MachineRecommendation
              dataFileName="dashboardMachineRowData.json"
              totalLossRatio="77.8%"
              accidentPeriodMinWidth={120}
              initialData={machineTableData}
            />
          )}
          {summaryType === "ALAE" && <ALAE />}
          {summaryType === "Counts" && <Counts />}
        </div>
      )}

      <Dialog
        header="Profile Filters"
        visible={showFiltersPopup}
        onHide={() => setShowFiltersPopup(false)}
        modal
        className="dashboard-filter-dialog"
      >
        <div className="form-wrapper">
          {/* FULL GRID FORM */}
          <div className="grid form-grid">
            {/* ROW 1 */}
            <div className="col-12 md:col-6 field">
              <label>Choose Valuation Year</label>
              <Dropdown
                value={form.val_years}
                options={valuationYearOptions}
                onChange={(e) => setForm({ ...form, val_years: e.value })}
                optionGroupChildren="items"
                placeholder="Select Valuation Year"
                display="chip"
                filter
                loading={isFiltersLoading && valuationYearOptions.length === 0}
                className="w-full"
              />
            </div>

            {/* ROW 2 */}
            <div className="col-12 md:col-6 field">
              <label>Choose Valuation Quarters</label>
              <Dropdown
                value={form.val_quaters}
                options={valuationQuartersOptions}
                onChange={(e) =>
                  // setForm({ ...form, val_quaters: e.value })
                  setForm({ ...form, val_quaters: e.value })
                }
                optionGroupChildren="items"
                placeholder="Select Valuation Quarters"
                display="chip"
                filter
                loading={isFiltersLoading && valuationQuartersOptions.length === 0}
                className="w-full"
              />
            </div>

            {/* ROW 3 */}
            <div className="col-12 md:col-6 field">
              <label>Choose Underwriting Unit</label>
              <Dropdown
                value={form.uw_units}
                options={uwOptions}
                onChange={(e) => setForm({ ...form, uw_units: e.value })}
                placeholder="Select UW Unit"
                display="chip"
                filter
                loading={isFiltersLoading && uwOptions.length === 0}
                className="w-full"
              />
            </div>

            {/* ROW 4 */}
            <div className="col-12 md:col-6 field">
              <label>Choose Revising Class</label>
              <Dropdown
                value={form.res_classes}
                options={revisionOptions}
                onChange={(e) => setForm({ ...form, res_classes: e.value })}
                placeholder="Select Revising Class"
                display="chip"
                filter
                loading={isFiltersLoading && revisionOptions.length === 0}
                className="w-full"
              />
            </div>

            {/* ROW 5 */}
            <div className="col-12 md:col-6 field">
              <label>Choose Loss Type</label>
              <Dropdown
                value={form.lossType}
                options={lossOptions}
                onChange={(e) => setForm({ ...form, lossType: e.value })}
                placeholder="Select Loss Type"
                display="chip"
                filter
                loading={isFiltersLoading && lossOptions.length === 0}
                className="w-full"
              />
            </div>
          </div>

          {/* BUTTON */}
          <div className="button-wrapper">
            <Button
              label="Submit"
              icon="pi pi-check"
              className="submit-btn"
              onClick={handleSubmit}
            />
          </div>
        </div>
      </Dialog>
    </div>
  );
};

export default DashboardContent;
