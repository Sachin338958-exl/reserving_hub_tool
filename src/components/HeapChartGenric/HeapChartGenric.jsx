import { useEffect } from "react";
import PropTypes from "prop-types";
import * as echarts from "echarts";
import ReactECharts from "echarts-for-react";
import "./HeapChartGenric.scss";
import { buildHeatmapOption } from "../../utils/heatmap.utils";
import { DEFAULT_HEATMAP_COLORS } from "../../constants/chart.constants";


const HeapChartGenric = ({ xAxisData, yAxisData, data, title, min, max }) => {
  const option = buildHeatmapOption({
    xAxisData,
    yAxisData,
    data,
    title,
    min,
    max,
    colors: DEFAULT_HEATMAP_COLORS,
  });
// Debugging log
// Debugging log
// Debugging log
// Debugging log


  return (
     <ReactECharts
      option={option}
      style={{ height: "500px", width: "100%" }}
    />
  );
};

HeapChartGenric.propTypes = {
  xAxisData: PropTypes.array.isRequired,
  yAxisData: PropTypes.array.isRequired,
  data: PropTypes.array.isRequired,
  title: PropTypes.string,
  min: PropTypes.number,
  max: PropTypes.number,
};

export default HeapChartGenric;
