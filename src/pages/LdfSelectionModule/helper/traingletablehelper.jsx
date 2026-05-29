
// ✅ Build triangle
export const buildTriangleTable = (data, valueType = "cumulative") => {
  const records = data.map((record) => ({
    accident_year: record.accident_year,
    dev_period: record.dev_period,
    value:
      valueType === "incremental"
        ? record.incremental_value
        : record.cumulative_value,
  }));

  const accidentYears = [
    ...new Set(records.map((r) => r.accident_year)),
  ].sort((a, b) => a - b);

  const devPeriods = [
    ...new Set(records.map((r) => r.dev_period)),
  ].sort((a, b) => a - b);

  const rows = accidentYears.map((year) => {
    const row = { year };

    devPeriods.forEach((period) => {
      const found = records.find(
        (r) =>
          r.accident_year === year &&
          r.dev_period === period
      );

      row[String(period)] = found ? found.value : "";
    });

    return row;
  });

  return { devPeriods, rows };
};

// ✅ Format values
export const formatTriangleValue = (value) => {
  if (value === "" || value == null) return "";
  return Number(value).toLocaleString("en-US", {
    maximumFractionDigits: 0,
  });
};

// ✅ Column stats
export const getColumnStats = (rows, field) => {
  const values = rows
    .map((r) => Number(r[field]))
    .filter((v) => !isNaN(v));

  return {
    min: Math.min(...values),
    max: Math.max(...values),
  };
};

// ✅ BLUE HEATMAP (#4169E1)
export const getHeatMapColor = (value, min, max) => {
  if (value === "" || value == null || isNaN(value)) return null;

  const ratio = (value - min) / (max - min || 1);

  const base = { r: 65, g: 105, b: 225 };

  const intensity = 0.15 + ratio * 0.85;

  return {
    backgroundColor: `rgba(${base.r}, ${base.g}, ${base.b}, ${intensity})`,
    color: ratio > 0.6 ? "#fff" : "#000",
  };
};
