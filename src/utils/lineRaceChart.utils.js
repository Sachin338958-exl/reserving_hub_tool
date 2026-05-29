export const buildLineChartOption = ({
  xAxisData = [],
  yAxisName = "Values",
  xAxisName = "X-Axis",
  seriesData = [],
  title = "",
  colors = [],
  legend = {},
  grid = {},
  tooltip = {},
}) => {
  return {
    title: { text: title, left: "center" },
    tooltip: { trigger: "axis", ...tooltip },
    legend: { top: "bottom", ...legend },
    grid: { left: "10%", right: "10%", bottom: "15%", containLabel: true, ...grid },
    xAxis: {
      type: "category",
      name: xAxisName,
      nameLocation: "middle",
      nameGap: 30,
      data: xAxisData,
      boundaryGap: false,
    },
    yAxis: {
      type: "value",
      name: yAxisName,
      nameLocation: "middle",
      nameGap: 55,
    },
    color: colors,
    series: seriesData.map((s, idx) => ({
      name: s.name,
      type: "line",
      smooth: s.smooth ?? true,
      data: s.data,
      lineStyle: { color: colors?.[idx] || undefined },
      showSymbol: s.showSymbol ?? false,
      ...s.extraProps, // for any additional custom props per series
    })),
  };
};

export const buildLineRaceChartOption = ({
    xAxisData = [],
    yAxisName = "Values",
    xAxisName = "X-Axis",
    seriesData = [],
    title = "",
    colors = [],
    legend = {},
    grid = {},
    tooltip = {},
    animationDuration = 1000,
    animationEasing = "linear",
}) => {
    return {
        title: { text: title, left: "center" },
        tooltip: { trigger: "axis", ...tooltip },
        legend: { top: "bottom", ...legend },
        grid: { left: "10%", right: "10%", bottom: "15%", containLabel: true, ...grid },
      xAxis: {
        type: "category",
        name: xAxisName,
        nameLocation: "middle",
        nameGap: 30,
        data: xAxisData,
        boundaryGap: false,
      },
      yAxis: {
        type: "value",
        name: yAxisName,
        nameLocation: "middle",
        nameGap: 55,
      },
        color: colors,
        animationDuration,
        animationEasing,
        series: seriesData.map((s, idx) => ({
            name: s.name,
            type: "line",
            smooth: s.smooth ?? true,
            data: s.data,
            lineStyle: { color: colors?.[idx] || undefined },
            showSymbol: s.showSymbol ?? false,
            ...s.extraProps,
        })),
    };
};