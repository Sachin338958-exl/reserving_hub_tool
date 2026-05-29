const PATTERN_SELECTION_API_URL = "https://dox7o4zo3n9sn.cloudfront.net/api/pattern-selection";
const CDF_CALCULATION_API_URL = "https://dox7o4zo3n9sn.cloudfront.net/api/cdf-calculation";

const MANDATORY_KEYS = new Set([
  "dev_period",
  "automated_ldf",
  "benchmark_ldf",
  "prior_selected_ldf",
  "cdf",
  "percentage_developed",
]);


export function generateMetricMap(preview) {
  if (!preview || !preview.length) return [];

  const sample = preview[0];
  const keys = Object.keys(sample);
  const ignored = new Set(["uw_unit", "res_class"]);

  const metricMap = [];

  // Define display names for specific metrics
  const displayMap = {
    automated_ldf: "Automated Estimate",
    automation_criteria: "Automated Criteria",
    benchmark_ldf: "Benchmark",
    prior_selected_ldf: "Prior Selected LDF",
    cdf: "Current Selected CDF",
    percentage_developed: "% Developed",
  };

  keys.forEach((key) => {
    if (ignored.has(key) || key.includes("_ex_outlier")) return;

    let display = "";
    if (key.startsWith("ldf_avg_")) {
      const num = key.replace("ldf_avg_", "");
      display = num === "all" ? "Avg All" : `Avg ${num}`;
    } else if (displayMap[key]) {
      display = displayMap[key];
    } else {
      // Skip keys not in the list
      return;
    }

    // Set conditional to false
    metricMap.push([key, display, false]);
  });

  return metricMap;
}

// it will fetch data checks options from session storage and return in a structured format for API body
function getDashboardConfigFromSession() {
  try {
    const storedConfig = JSON.parse(
      sessionStorage.getItem("dashboardConfig") || "{}",
    );

    return storedConfig && typeof storedConfig === "object" ? storedConfig : {};
  } catch {
    return {};
  }
}

//this will prepare the body for pattern selection API by fetching necessary details from session storage and normalizing the structure if needed
export function getSessionBody() {
  const dashboardConfig = getDashboardConfigFromSession();
  const uwUnit = dashboardConfig.uw_unit ?? dashboardConfig.uw_units ?? "";
  const resClass =
    dashboardConfig.res_classes ?? dashboardConfig.res_class ?? "";

  const sessionBody = {
    uw_unit: [],
    res_class: [],
    accident_year: [],
    dev_period: [],
    user_selected_outlier: [],
  };

  const stored =
    sessionStorage.getItem("removedOutliers") ||
    sessionStorage.getItem("incrementAgeToAgeTable_selectedCells");

  if (!stored) {
    return sessionBody;
  }

  try {
    const parsed = JSON.parse(stored);
    let normalizedSelection = null;

    if (
      parsed &&
      Array.isArray(parsed.accident_year) &&
      Array.isArray(parsed.dev_period) &&
      Array.isArray(parsed.user_selected_outlier)
    ) {
      normalizedSelection = {
        accident_year: parsed.accident_year,
        dev_period: parsed.dev_period,
        user_selected_outlier: parsed.user_selected_outlier,
      };
    } else if (Array.isArray(parsed) && parsed.length > 0) {
      normalizedSelection = {
        accident_year: parsed.map((cell) => cell.accident_year ?? cell.year),
        dev_period: parsed.map((cell) => cell.dev_period ?? cell.period),
        user_selected_outlier: parsed.map(
          (cell) => cell.user_selected_outlier ?? 1,
        ),
      };
    }

    if (
      !normalizedSelection ||
      normalizedSelection.accident_year.length === 0
    ) {
      return sessionBody;
    }

    const count = normalizedSelection.accident_year.length;

    return {
      uw_unit: Array(count).fill(uwUnit),
      res_class: Array(count).fill(resClass),
      accident_year: normalizedSelection.accident_year,
      dev_period: normalizedSelection.dev_period,
      user_selected_outlier: normalizedSelection.user_selected_outlier,
    };
  } catch {
    return sessionBody;
  }
}

export function getDevPeriods(preview) {
  return Array.from(new Set(preview.map((row) => row.dev_period))).sort(
    (a, b) => Number(a) - Number(b),
  );
}

export function getMetricMapEntry(metric, metricMap) {
  return metricMap.find(([, display]) => display === metric);
}

export function getSelectedLdfKey(metric, metricMap) {
  const metricMapEntry = getMetricMapEntry(metric, metricMap);

  if (!metricMapEntry) {
    return null;
  }

  const [baseKey] = metricMapEntry;

  return baseKey;
}


function filterPreviewRow(row, selectedAvgMetrics) {
  const filteredRow = {};

  for (const [key, value] of Object.entries(row)) {
    // ✅ always keep mandatory keys
    if (MANDATORY_KEYS.has(key)) {
      filteredRow[key] = value;
      continue;
    }

    // ❌ never keep _ex_outlier
    if (key.endsWith("_ex_outlier")) {
      continue;
    }

    // ✅ apply simple selection rules
    for (const { key: baseKey, selected, excludeHiLow } of selectedAvgMetrics) {
      // selected → exact key
      if (selected && key === baseKey) {
        filteredRow[key] = value;
        break;
      }

      // excludeHiLow → prefix keys
      if (excludeHiLow && key.startsWith(baseKey)) {
        filteredRow[key] = value;
        break;
      }
    }
  }

  return filteredRow;
}

export async function fetchPatternSelectionData(selectedAvgMetrics = []) {
  const sessionBody = getSessionBody();

  const response = await fetch(PATTERN_SELECTION_API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(sessionBody),
  });

  if (!response.ok) {
    throw new Error("Failed to fetch pattern selection data");
  }

  const data = await response.json();
  const preview = data?.data?.preview || [];

  const filteredPreview = preview.map(row =>
    filterPreviewRow(row, selectedAvgMetrics)
  );

  const periods = getDevPeriods(filteredPreview); // ✅ dev_period guaranteed
  const metricMap = generateMetricMap(filteredPreview);

  return {
    preview: filteredPreview,
    periods,
    metricMap,
  };
}

// export async function fetchPatternSelectionData(selectedAvgMetrics = []) {
  
//   const sessionBody = getSessionBody();

//   const response = await fetch(PATTERN_SELECTION_API_URL, {
//     method: "POST",
//     headers: {
//       "Content-Type": "application/json",
//     },
//     body: JSON.stringify(sessionBody),
//   });

//   if (!response.ok) {
//     throw new Error("Failed to fetch pattern selection data");
//   }

//   const data = await response.json();
//   const preview = data?.data?.preview || [];
//   const periods = getDevPeriods(preview);
//   const metricMap = generateMetricMap(preview);

//   return {
//     preview,
//     periods,
//     metricMap,
//   };
// }

export async function fetchCdfCalculation(body, logLabel) {
  console.log(logLabel, body);

  const response = await fetch(CDF_CALCULATION_API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    throw new Error("Failed to fetch CDF calculation");
  }

  const data = await response.json();
  return Array.isArray(data?.data?.preview) ? data.data.preview : [];
}

export function updateCdfAndPercDevOverrides(
  preview,
  setCdfOverrides,
  setPercDevOverrides,
) {
  if (!preview.length) {
    return;
  }

  setCdfOverrides((prev) => {
    const updated = { ...prev };
    preview.forEach((item) => {
      updated[item.dev_period] = item.cdf;
    });
    return updated;
  });

  setPercDevOverrides((prev) => {
    const updated = { ...prev };
    preview.forEach((item) => {
      updated[item.dev_period] = item.percentage_developed;
    });
    return updated;
  });
}

export function buildSinglePeriodCdfBody({
  patternData,
  metric,
  period,
  metricMap,
}) {
  const found = patternData.find((row) => row.dev_period === period);

  if (!found) {
    return null;
  }

  const selectedLdfKey = getSelectedLdfKey(metric, metricMap);
  const selectedLdf = selectedLdfKey ? found[selectedLdfKey] : undefined;

  if (selectedLdf === undefined) {
    return null;
  }

  return {
    uw_unit: ["Liability"],
    res_class: ["Auto_Bodily_Injury"],
    dev_period: [found.dev_period],
    selected_ldf: [selectedLdf],
    ldf_method: selectedLdfKey,
  };
}

export function buildAllPeriodsCdfBody({
  patternData,
  devPeriods,
  metric,
  metricMap,
}) {
  const ldfMethod = getSelectedLdfKey(metric, metricMap);

  if (!ldfMethod) {
    return null;
  }

  const uw_unit = [];
  const res_class = [];
  const dev_period = [];
  const selected_ldf = [];

  devPeriods.forEach((period) => {
    const found = patternData.find((row) => row.dev_period === period);
    if (!found) {
      return;
    }
    uw_unit.push("Liability");
    res_class.push("Auto_Bodily_Injury");
    dev_period.push(found.dev_period);
    selected_ldf.push(found[ldfMethod]);
  });

  if (!uw_unit.length || !res_class.length || !dev_period.length) {
    return null;
  }

  return {
    uw_unit,
    res_class,
    dev_period,
    selected_ldf,
    ldf_method: ldfMethod,
  };
}

export function buildManualSelectionCdfBody({ period, manualValue }) {
  const selectedLdf = manualValue === "" || manualValue === null || manualValue === undefined
    ? undefined
    : Number(manualValue);

  if (selectedLdf === undefined || Number.isNaN(selectedLdf)) {
    return null;
  }

  return {
    uw_unit: ["Liability"],
    res_class: ["Auto_Bodily_Injury"],
    dev_period: [period],
    selected_ldf: [selectedLdf],
    ldf_method: "manual_selection",
  };
}
