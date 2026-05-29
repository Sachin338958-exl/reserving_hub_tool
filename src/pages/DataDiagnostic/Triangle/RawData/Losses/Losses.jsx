import { useEffect } from "react";
import { useState } from "react";
import {
  fetchLocalJsonDynamic,
} from "../../../../../services/api";
import GenericAgGrid from "../../../../../components/GenericAgGrid/GenericAgGrid";
import LineChartGeneric from "../../../../../components/LineChartGeneric/LineChartGeneric";

import "./Losses.scss";
const Losses = ({ selectedTriangleTypes, activeIndex, selectedOptions }) => {
  // State to hold row data
  const [rowData, setRowData] = useState([]);

  const columnDefs = [
    {
      headerName: " Year",
      field: "AY",
      pinned: "left",
      width: 80,
    },
    { headerName: "0", field: "0" },
    { headerName: "12", field: "12" },
    { headerName: "24", field: "24" },
    { headerName: "36", field: "36" },
    { headerName: "48", field: "48" },
    { headerName: "60", field: "60" },
    { headerName: "72", field: "72" },
    { headerName: "84", field: "84" },
    { headerName: "96", field: "96" },
    { headerName: "108", field: "108" },
    { headerName: "120", field: "120" },
  ];

  useEffect(() => {
    if (activeIndex === 0) { // Check if the Losses tab is active
      loadData();
    }
  }, [activeIndex]); // Re-run when activeIndex changes
  const loadData = async () => {
    try {
      // Fetch from REST API
      const data = await fetchLocalJsonDynamic("lossDataTable.json");
      setRowData(data);
    } catch (err) {
      console.error("Error loading data:", err);
    }
  };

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


  const xAxis = [0, 12, 24, 36, 48, 60, 72, 84, 96, 108, 120];

  const series = [
    {
      name: "2015",
      data: [
        0, 12000, 18500, 21500, 22800, 23300, 23500, 23600, 23680, 23720, 23750,
      ],
    },
    {
      name: "2016",
      data: [0, 12800, 19700, 23000, 24500, 25100, 25350, 25450, 25500, 25550],
    },
    {
      name: "2017",
      data: [0, 13500, 21000, 24800, 26600, 27400, 27800, 28000, 28100],
    },
    {
      name: "2018",
      data: [0, 15000, 23800, 28500, 31000, 32200, 32800, 33100],
    },
    { name: "2019", data: [0, 17000, 26800, 32500, 35000, 36500, 37200] },
    { name: "2020", data: [0, 16000, 24500, 29800, 32500, 34000] },
    { name: "2021", data: [0, 18500, 28500, 34200, 37000] },
    { name: "2022", data: [0, 21000, 32800, 39500] },
    { name: "2023", data: [0, 24500, 38500] },
    { name: "2024", data: [0, 26000] },
  ];

  const colors = ["#5470c6", "#91cc75", "#fac858", "#ee6666"]; // dynamic line colors

  // const accidentYears = ["2018", "2019", "2020", "2021", "2022", "2023"];

  // const devYears = ["12", "24", "36", "48", "60", "72"];

  // const heatmapData = [
  //   [0, 0, 120],
  //   [0, 1, 180],
  //   [0, 2, 220],
  //   [0, 3, 260],
  //   [0, 4, 300],
  //   [0, 5, 340],
  //   [1, 0, 150],
  //   [1, 1, 210],
  //   [1, 2, 250],
  //   [1, 3, 290],
  //   [1, 4, 320],
  //   [2, 0, 170],
  //   [2, 1, 230],
  //   [2, 2, 280],
  //   [2, 3, 310],
  //   [3, 0, 200],
  //   [3, 1, 260],
  //   [3, 2, 300],
  //   [4, 0, 220],
  //   [4, 1, 280],
  //   [5, 0, 250],
  // ];

  return (
    <div className="Losses-component">
      {selectedTriangleTypes.includes("chart") ? (
        // Show Heatmap Chart
        <div className="chart-container">
          {/* <HeapChartGenric
            xAxisData={devYears}
            yAxisData={accidentYears}
            data={heatmapData}
            title="Loss Development Triangle"
            min={100}
            max={350}
          /> */}
          <LineChartGeneric
            xAxisData={xAxis}
            seriesData={series}
            title="Incurred Losses"
            xAxisName="Development Period"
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

export default Losses;
