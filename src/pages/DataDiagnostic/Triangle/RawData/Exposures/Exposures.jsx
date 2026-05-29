
import { useEffect } from "react";
import { useState } from "react";
//import { API_URLS } from "../../../../../constants/api-urls";
import { get, fetchLocalJson, fetchLocalJsonDynamic } from "../../../../../services/api";
import LineChartGeneric from "../../../../../components/LineChartGeneric/LineChartGeneric";
import GenericAgGrid from '../../../../../components/GenericAgGrid/GenericAgGrid';
import "./Exposures.scss";

const Exposures = ({ selectedTriangleTypes, activeIndex, selectedOptions }) => {
  const [rowData, setRowData] = useState([]);
  const columnDefs = [
    { headerName: "AY", field: "ay", },
    { headerName: "Written Exposure", field: "writtenExposure" },
    { headerName: "Written Premium", field: "writtenPremium" },
    { headerName: "Earned Exposure", field: "earnedExposure" },
    { headerName: "Earned Premium", field: "earnedPremium" }
  ];

  //   const columnDefs = [
  //   { headerName: "AY", field: "AY", pinned: "left" },
  //   { headerName: "12", field: "12" },
  //   { headerName: "24", field: "24" },
  //   { headerName: "36", field: "36" },
  //   { headerName: "48", field: "48" },
  //   { headerName: "60", field: "60" },
  //   { headerName: "72", field: "72" },
  //   { headerName: "84", field: "84" },
  //   { headerName: "96", field: "96" },
  //   { headerName: "108", field: "108" },
  //   { headerName: "120", field: "120" }
  // ];



  useEffect(() => {
    if (activeIndex === 2) { // Check if the Exposures tab is active
      loadData();
    }
  }, [activeIndex]); // Re-run when activeIndex changes

  useEffect(() => {
    if (rowData.length > 0) {
      applyFilter();
    }
  }, [selectedOptions]);

  const applyFilter = () => {

    // Example logic:
    if (selectedOptions.dropdown === "earned exposure") {
    }

    if (selectedOptions.checkbox.includes("incremental")) {
    }
  };

  const loadData = async () => {
    try {
      // Fetch from REST API
      const data = await fetchLocalJsonDynamic("triangleRawDataExposure.json");
// Debug log to check the fetched data
      setRowData(data);
    } catch (err) {
      console.error("Error loading data:", err);
    }
  };

  const xAxis = [
    2015, 2016, 2017, 2018, 2019,
    2020, 2021, 2022, 2023, 2024
  ];

  const series = [
    {
      name: "Written Exposure",
      type: "line",
      data: [10000, 10500, 11000, 11800, 12500, 12000, 13000, 14000, 15500, 39000]
    },
    {
      name: "Earned Exposure",
      type: "line",
      data: [10000, 10500, 11000, 11800, 12500, 12000, 13000, 14000, 15190, 12000]
    },

  ];

  const colors = [
    "#5470C6", // Written Exposure
    "#EE6666", // Earned Exposure
  ];

  return (
    <div className="Exposures-component">
      {selectedTriangleTypes.includes("chart") ? (
        // Show Heatmap Chart
        <div className="chart-container">

          <LineChartGeneric
            xAxisData={xAxis}
            seriesData={series}
            title="Exposures"
            xAxisName="Accident Year"
            yAxisName="Amount"
            colors={colors}
            legend={{ bottom: "bottom", left: "center" }}
            grid={{ left: "5%", right: "5%", bottom: "10%" }}
            race={true} // <-- enable line-race mode
          />
        </div>
      ) : (
        // Show Table
        <GenericAgGrid
          rowData={rowData}
          columnDefs={columnDefs}
          suppressHorizontalScroll={false}
          pagination={true}
          paginationPageSize={10}
          paginationPageSizeSelector={[5, 10, 20, 50, 100]}
          rowSelection="multiple"
          domLayout="autoHeight"
          defaultColDef={{ resizable: false, sortable: false, filter: false }}
        />
      )}
    </div>
  );
};

export default Exposures;
