export const buildHeatmapOption = ({
  xAxisData = [],
  yAxisData = [],
  data = [],
  title = "",
  min = 0,
  max = 500,
  colors = [],
}) => {
  return {
    title: {
      text: title,
      left: "center",
    },

    tooltip: {
      position: "top",
      formatter: (params) => {
        const [yIndex, xIndex, value] = params.data;

        return `
        Y: ${yAxisData[yIndex]} <br/>
        X: ${xAxisData[xIndex]} <br/>
        Value: ${value}
        `;
      },
    },

    grid: {
      height: "70%",
      top: "10%",
    },

    xAxis: {
      type: "category",
      data: xAxisData,
      splitArea: { show: true },
    },

    yAxis: {
      type: "category",
      data: yAxisData,
      splitArea: { show: true },
    },

    visualMap: {
      min,
      max,
      calculable: true,
      orient: "horizontal",
      left: "center",
      bottom: "5%",
      inRange: {
        color: colors,
      },
    },

    series: [
      {
        type: "heatmap",
        data,
        label: {
          show: true,
        },
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
          },
        },
      },
    ],
  };
};