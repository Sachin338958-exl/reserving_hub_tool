import React from "react";
import PropTypes from "prop-types";
import ReactECharts from "echarts-for-react";
// import { DEFAULT_HEATMAP_COLORS } from "../../constants/chart.constants"; // optional for colors
import {
  DEFAULT_LINE_COLORS,
  DEFAULT_CHART_PROPS,
} from "../../constants/chart.constants";
// import { buildLineRaceChartOption as buildLineChartOption } from "../../utils/lineRaceChart.utils";
import { buildLineChartOption, buildLineRaceChartOption } from "../../utils/lineRaceChart.utils";
import "./LineChartGeneric.scss";
const LineChartGeneric = ({
  xAxisData,
  seriesData,
  title,
  colors = DEFAULT_LINE_COLORS,
  legend,
  grid,
  tooltip,
  xAxisName,
  yAxisName,
  race = false, // new prop
}) => {
  const option = race
    ? buildLineRaceChartOption({ // use line-race builder if race=true
        xAxisData,
        seriesData,
        title,
        colors,
        legend,
        grid,
        tooltip,
        xAxisName,
        yAxisName,
      })
    : buildLineChartOption({ // default line chart
        xAxisData,
        seriesData,
        title,
        colors,
        legend,
        grid,
        tooltip,
        xAxisName,
        yAxisName,
      });

  return <ReactECharts option={option} />;
};

LineChartGeneric.propTypes = {
  xAxisData: PropTypes.array.isRequired,
  seriesData: PropTypes.arrayOf(
    PropTypes.shape({
      name: PropTypes.string.isRequired,
      data: PropTypes.array.isRequired,
      smooth: PropTypes.bool,
      showSymbol: PropTypes.bool,
      extraProps: PropTypes.object,
    })
  ).isRequired,
  title: PropTypes.string,
  colors: PropTypes.array,
  legend: PropTypes.object,
  grid: PropTypes.object,
  tooltip: PropTypes.object,
  xAxisName: PropTypes.string,
  yAxisName: PropTypes.string,
};

export default LineChartGeneric;
