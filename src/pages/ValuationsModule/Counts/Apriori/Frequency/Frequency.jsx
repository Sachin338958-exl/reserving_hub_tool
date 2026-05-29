import { useEffect } from "react";
import { useState } from "react";
import GenericAgGrid from "../../../../../components/GenericAgGrid/GenericAgGrid";
import LineChartGeneric from "../../../../../components/LineChartGeneric/LineChartGeneric";
import { fetchLocalJsonDynamic } from "../../../../../services/api";
import { Dropdown } from "primereact/dropdown";

const numberFormatter = new Intl.NumberFormat("en-US");
const decimalFormatter = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 3,
  maximumFractionDigits: 3,
});

const toNumber = (value) => {
  if (value === null || value === undefined || String(value).trim() === "") {
    return 0;
  }

  return Number(String(value).replace(/,/g, "")) || 0;
};

const round3 = (value) => Math.round((value + Number.EPSILON) * 1000) / 1000;

const calculateSelectedAPrioriFrequency = (row) => {
  const selection = row?.APrioriFrequencySelection;

  if (selection === "Manual Selected Frequency") {
    return toNumber(row?.ManualSelectedFrequency);
  }

  if (selection === "Prior Selected Frequency") {
    return toNumber(row?.PriorSelectedFrequency);
  }

  if (selection === "Machine Estimated Frequency") {
    return toNumber(row?.MachineEstimatedFrequency);
  }

  return toNumber(row?.DetrendedFrequency);
};

const Frequency = ({ tab, index, level, toggleState = "Table" }) => {
  const [rowData, setRowData] = useState([]);

  useEffect(() => {
    loadData();
  }, [index]);

  const loadData = async () => {
    try {
      const data = await fetchLocalJsonDynamic("countsAprioriFrequency.json");

      const hydratedData = (data || []).map((row) => {
        const ultimateExposure = toNumber(row.UltimateExposure);
        const initialExpectedUltimateCounts = toNumber(
          row.InitialExpectedUltimateCounts,
        );
        const observedFrequency = ultimateExposure
          ? round3(initialExpectedUltimateCounts / ultimateExposure)
          : 0;
        const frequencyTrendIndex = toNumber(row.FrequencyTrendIndex) || 1;
        const trendedFrequency = round3(observedFrequency * frequencyTrendIndex);
        const weights = toNumber(row.Weights) || 1;
        const detrendedFrequency = toNumber(row.DetrendedFrequency) || trendedFrequency;
        const manualSelectedFrequency =
          toNumber(row.ManualSelectedFrequency) || detrendedFrequency;
        const priorSelectedFrequency =
          toNumber(row.PriorSelectedFrequency) || detrendedFrequency;
        const machineEstimatedFrequency =
          toNumber(row.MachineEstimatedFrequency) || detrendedFrequency;
        const aPrioriSelection =
          row.APrioriFrequencySelection || "Detrended Frequency";

        const nextRow = {
          ...row,
          UltimateExposure: ultimateExposure,
          InitialExpectedUltimateCounts: initialExpectedUltimateCounts,
          ObservedFrequency: observedFrequency,
          FrequencyTrendIndex: frequencyTrendIndex,
          TrendedFrequency: trendedFrequency,
          Weights: weights,
          DetrendedFrequency: detrendedFrequency,
          ManualSelectedFrequency: manualSelectedFrequency,
          PriorSelectedFrequency: priorSelectedFrequency,
          MachineEstimatedFrequency: machineEstimatedFrequency,
          APrioriFrequencySelection: aPrioriSelection,
        };

        return {
          ...nextRow,
          SelectedAPrioriFrequency: calculateSelectedAPrioriFrequency(nextRow),
        };
      });

      setRowData(hydratedData);
    } catch (err) {
      console.error("Error loading Frequency data:", err);
    }
  };

  const refreshPinnedTotals = (api) => {
    const latestData = [];

    api.forEachNode((node) => {
      if (!node.rowPinned) {
        latestData.push(node.data);
      }
    });

    api.setGridOption("pinnedBottomRowData", calculateTotals(latestData));
  };

  const APrioriFrequencyDropdown = (props) => {
    if (props.node?.rowPinned) {
      return <span>{props.value || ""}</span>;
    }

    const [value, setValue] = useState(props.value || "Detrended Frequency");

    const options = [
      { label: "Detrended Frequency", value: "Detrended Frequency" },
      { label: "Manual Selected Frequency", value: "Manual Selected Frequency" },
      { label: "Prior Selected Frequency", value: "Prior Selected Frequency" },
      { label: "Machine Estimated Frequency", value: "Machine Estimated Frequency" },
    ];

    const handleChange = (event) => {
      const nextSelection = event.value;
      setValue(nextSelection);

      const rowWithSelection = {
        ...props.node.data,
        APrioriFrequencySelection: nextSelection,
      };

      props.node.setData({
        ...rowWithSelection,
        SelectedAPrioriFrequency:
          calculateSelectedAPrioriFrequency(rowWithSelection),
      });

      refreshPinnedTotals(props.api);
    };

    return (
      <Dropdown
        value={value}
        options={options}
        onChange={handleChange}
        placeholder="Select"
        className="custom-aggrid-dropdown"
        checkmark={true}
        highlightOnSelect={true}
      />
    );
  };

  const columnDefs = [
    {
      headerName: "Accident Period",
      field: "AccidentPeriod",
      pinned: "left",
      minWidth: 95,
      resizable: true,
      wrapHeaderText: true,
      autoHeaderHeight: true,
      cellRenderer: (params) => (params.node?.rowPinned ? "Total" : params.value),
    },
    {
      headerName: "Ultimate Exposure",
      field: "UltimateExposure",
      resizable: true,
      wrapHeaderText: true,
      autoHeaderHeight: true,
      valueFormatter: (params) => numberFormatter.format(params.value || 0),
    },
    {
      headerName: "Initial Expected Ultimate Counts",
      field: "InitialExpectedUltimateCounts",
      resizable: true,
      wrapHeaderText: true,
      autoHeaderHeight: true,
      valueFormatter: (params) => numberFormatter.format(params.value || 0),
    },
    {
      headerName: "Observed Frequency",
      field: "ObservedFrequency",
      resizable: true,
      wrapHeaderText: true,
      autoHeaderHeight: true,
      valueFormatter: (params) => decimalFormatter.format(params.value || 0),
    },
    {
      headerName: "Frequency Trend - Index",
      field: "FrequencyTrendIndex",
      resizable: true,
      wrapHeaderText: true,
      autoHeaderHeight: true,
      valueFormatter: (params) => decimalFormatter.format(params.value || 0),
    },
    {
      headerName: "Trended Frequency",
      field: "TrendedFrequency",
      resizable: true,
      wrapHeaderText: true,
      autoHeaderHeight: true,
      valueFormatter: (params) => decimalFormatter.format(params.value || 0),
    },
    {
      headerName: "Weights",
      field: "Weights",
      resizable: true,
      wrapHeaderText: true,
      autoHeaderHeight: true,
      singleClickEdit: true,
      editable: (params) => !params.node?.rowPinned,
      cellEditor: "agTextCellEditor",
      valueParser: (params) => toNumber(params.newValue),
      cellClass: "editable-cell",
      valueFormatter: (params) => {
        if (params.node?.rowPinned) return "";
        return numberFormatter.format(params.value || 0);
      },
    },
    {
      headerName: "Detrended Frequency",
      field: "DetrendedFrequency",
      resizable: true,
      wrapHeaderText: true,
      autoHeaderHeight: true,
      valueFormatter: (params) => decimalFormatter.format(params.value || 0),
    },
    {
      headerName: "Manual Selected Frequency",
      field: "ManualSelectedFrequency",
      resizable: true,
      wrapHeaderText: true,
      autoHeaderHeight: true,
      singleClickEdit: true,
      editable: (params) => !params.node?.rowPinned,
      cellEditor: "agTextCellEditor",
      valueParser: (params) => toNumber(params.newValue),
      cellClass: "editable-cell",
      valueFormatter: (params) => decimalFormatter.format(params.value || 0),
    },
    {
      headerName: "Prior Selected Frequency",
      field: "PriorSelectedFrequency",
      resizable: true,
      wrapHeaderText: true,
      autoHeaderHeight: true,
      valueFormatter: (params) => decimalFormatter.format(params.value || 0),
    },
    {
      headerName: "Machine Estimated Frequency",
      field: "MachineEstimatedFrequency",
      resizable: true,
      wrapHeaderText: true,
      autoHeaderHeight: true,
      valueFormatter: (params) => decimalFormatter.format(params.value || 0),
    },
    {
      headerName: "A-priori Frequency - Selection",
      field: "APrioriFrequencySelection",
      minWidth: 190,
      resizable: true,
      wrapHeaderText: true,
      autoHeaderHeight: true,
      cellRenderer: APrioriFrequencyDropdown,
      valueFormatter: (params) => params.value || "",
    },
    {
      headerName: "Selected A-priori Frequency",
      field: "SelectedAPrioriFrequency",
      resizable: true,
      wrapHeaderText: true,
      autoHeaderHeight: true,
      valueFormatter: (params) => decimalFormatter.format(params.value || 0),
    },
  ];

  const calculateTotals = (data) => {
    const UltimateExposure = (data || []).reduce(
      (sum, row) => sum + (Number(row.UltimateExposure) || 0),
      0,
    );

    const InitialExpectedUltimateCounts = (data || []).reduce(
      (sum, row) => sum + (Number(row.InitialExpectedUltimateCounts) || 0),
      0,
    );

    const SelectedAPrioriFrequency = (data || []).reduce(
      (sum, row) => sum + (Number(row.SelectedAPrioriFrequency) || 0),
      0,
    );

    return [
      {
        AccidentPeriod: "Total",
        UltimateExposure,
        InitialExpectedUltimateCounts,
        SelectedAPrioriFrequency,
        APrioriFrequencySelection: "",
      },
    ];
  };

  const handleCellValueChanged = (params) => {
    if (params.node?.rowPinned) {
      return;
    }

    if (
      params.colDef?.field === "Weights" ||
      params.colDef?.field === "ManualSelectedFrequency"
    ) {
      const nextRow = {
        ...params.data,
        SelectedAPrioriFrequency: calculateSelectedAPrioriFrequency(params.data),
      };
      params.node.setData(nextRow);
    }

    refreshPinnedTotals(params.api);
  };

  const chartXAxisData = rowData.map((row) => String(row.AccidentPeriod));
  const chartSeriesData = [
    {
      name: "Selected A-priori Frequency",
      data: rowData.map((row) => Number(row.SelectedAPrioriFrequency) || 0),
      smooth: true,
      showSymbol: true,
    },
    {
      name: "Detrended Frequency",
      data: rowData.map((row) => Number(row.DetrendedFrequency) || 0),
      smooth: true,
      showSymbol: true,
    },
  ];

  return (
    <div className="Frequency-component">
      {toggleState === "Chart" ? (
        <div style={{ width: "100%", minHeight: "420px", padding: "0.5rem" }}>
          <LineChartGeneric
            xAxisData={chartXAxisData}
            seriesData={chartSeriesData}
            title="A-priori Frequency"
            xAxisName="Accident Period"
            yAxisName="Frequency"
          />
        </div>
      ) : (
        <GenericAgGrid
          rowData={rowData}
          columnDefs={columnDefs}
          pinnedBottomRowData={calculateTotals(rowData)}
          onCellValueChanged={handleCellValueChanged}
          suppressHorizontalScroll={false}
          pagination={false}
          domLayout="autoHeight"
          rowSelection="multiple"
          defaultColDef={{ resizable: false, sortable: false, filter: false }}
          tooltipShowDelay={500}
          tooltipShowMode={"whenTruncated"}
          stopEditingWhenCellsLoseFocus={true}
        />
      )}
    </div>
  );
};

export default Frequency;
