import { useEffect } from "react";
import { useState } from "react";
import { fetchLocalJsonDynamic } from "../../../../../services/api";
import GenericAgGrid from "../../../../../components/GenericAgGrid/GenericAgGrid";
import dataDignostic from "../../../../../assets/data/dataDignostic.json";
import LineChartGeneric from "../../../../../components/LineChartGeneric/LineChartGeneric";
import "./Premium.scss";
const Premiums = ({ selectedTriangleTypes, activeIndex, selectedOptions }) => {
  // State to hold row data
  const [rowData, setRowData] = useState([]);

  const columnDefs = [
    { headerName: "AY/Dev", field: "AY_Dev", sortable: true, filter: true, resizable: true },
    { headerName: "12", field: "12", sortable: true, filter: true, resizable: true },
    { headerName: "24", field: "24", sortable: true, filter: true, resizable: true },
    { headerName: "36", field: "36", sortable: true, filter: true, resizable: true },
    { headerName: "48", field: "48", sortable: true, filter: true, resizable: true },
    { headerName: "60", field: "60", sortable: true, filter: true, resizable: true },
    { headerName: "72", field: "72", sortable: true, filter: true, resizable: true },
    { headerName: "84", field: "84", sortable: true, filter: true, resizable: true },
    { headerName: "96", field: "96", sortable: true, filter: true, resizable: true },
    { headerName: "108", field: "108", sortable: true, filter: true, resizable: true },
    { headerName: "120", field: "120", sortable: true, filter: true, resizable: true }
  ];


  useEffect(() => {
    if (activeIndex === 1) { // Check if the Exposures tab is active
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
      const data = await fetchLocalJsonDynamic("writtenPremium.json");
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
      name: "Written Premium",
      type: "line",
      data: [
        25000, // 2015
        26500, // 2016
        28000, // 2017
        31000, // 2018
        34000, // 2019
        33000, // 2020
        37000, // 2021
        42000, // 2022
        48000, // 2023
        52000  // 2024
      ]
    }
  ];

  const colors = [
    "#91CC75" // Written Premium
  ];

  return (
    <div className="Premiums-component">
      {selectedTriangleTypes.includes("chart") ? (
        // Show Heatmap Chart
        <div className="chart-container">

          <LineChartGeneric
            xAxisData={xAxis}
            seriesData={series}
            title="Written Premiums"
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

export default Premiums;
