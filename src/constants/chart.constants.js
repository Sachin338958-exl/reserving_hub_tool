export const DEFAULT_HEATMAP_COLORS = [
  "#e0f3f8",
  "#abd9e9",
  "#74add1",
  "#4575b4",
  "#313695",
];

export const DEFAULT_VISUAL_MAP = {
  min: 0,
  max: 500,
};

export const DEFAULT_LINE_COLORS = [
  "#5470c6",
  "#91cc75",
  "#fac858",
  "#ee6666",
  "#73c0de",
  "#3ba272",
  "#fc8452",
  "#9a60b4",
  "#ea7ccc",
];

export const DEFAULT_CHART_PROPS = {
  title: "",
  tooltip: { trigger: "axis" },
  legend: { top: "bottom" },
  grid: { left: "10%", right: "10%", bottom: "15%", containLabel: true },
  xAxis: { type: "category", name: "", boundaryGap: false },
  yAxis: { type: "value", name: "" },
};