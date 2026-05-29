
// ✅ Extract numeric value
export const extractNumericValue = (value) => {
  if (value == null || value === "") return null;

  if (typeof value === "string") {
    return parseFloat(value.replace("%", ""));
  }

  return Number(value);
};

// ✅ Column stats
export const getColumnStatsMap = (rows, periods) => {
  const stats = {};

  periods.forEach((p) => {
    const values = rows
      .map((r) => extractNumericValue(r[p]))
      .filter((v) => !isNaN(v));

    stats[p] = {
      min: values.length ? Math.min(...values) : 0,
      max: values.length ? Math.max(...values) : 1,
    };
  });

  return stats;
};

// ✅ Heatmap (blue)
export const getHeatMapColor = (value, min, max) => {
  if (value == null || isNaN(value)) return null;

  const ratio = (value - min) / (max - min || 1);

  const base = { r: 65, g: 105, b: 225 };
  const intensity = 0.15 + ratio * 0.85;

  return {
    backgroundColor: `rgba(${base.r}, ${base.g}, ${base.b}, ${intensity})`,
    color: ratio > 0.6 ? "#fff" : "#000",
  };
};

// ✅ Outlier + Click
export const getOutlierStyle = (
  dataItem,
  selectedOption,
  isClicked
) => {
  if (!dataItem) return null;

  const isOutlier =
    selectedOption === "link"
      ? dataItem.dev_factor_outlier === 1
      : dataItem.incr_lr_outlier === 1;

  // ✅ CLICK → bright red
  if (isClicked) {
    return {
      backgroundColor: "#ff1744",
      color: "#fff",
      fontWeight: "bold",
    };
  }

  // ✅ API OUTLIER → light red
  if (isOutlier) {
    return {
      backgroundColor: "#ffcdd2",
    };
  }

  return null;
};
