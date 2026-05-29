import { useEffect, useMemo, useState } from "react";
import { RadioButton } from "primereact/radiobutton";
import GenericAgGrid from "../../../../components/GenericAgGrid/GenericAgGrid";
import LineChartGeneric from "../../../../components/LineChartGeneric/LineChartGeneric";
import { Button } from "primereact/button";
import "./checkFit.css";

const CHECK_FIT_GRAPH_OPTIONS = {
  PERCENTAGE_DEVELOPED: "percentage-developed",
  LDF_PROGRESSION: "ldf-progression",
};

const PERCENTAGE_DEVELOPED_API_URL =
  "https://dox7o4zo3n9sn.cloudfront.net/api/percentage-developed-graph";
const LDF_PROGRESSION_API_URL =
  "https://dox7o4zo3n9sn.cloudfront.net/api/ldf-progression-graph";

const mapOptionsToApiPayload = (options = {}) => ({
  triangle_types: options.triangle_types || options["Triangle Type"] || "",
  ceded_type_inputs:
    options.ceded_type_inputs || options["Ceded Type"] || "",
  development_periods:
    options.development_periods || options["Development Period"] || "",
  uw_units: options.uw_units || "",
  res_classes: options.res_classes || "",
  val_years: options.val_years || "",
  val_quaters: options.val_quaters || options.val_quarters || "",
});

const normalizePeriod = (value) => Number(value);

const buildSeriesData = (
  points = [],
  xAxisData = [],
  valueKey,
  name,
  valueTransformer = (value) => Number(value),
) => {
  const pointMap = new Map(
    points.map((point) => [normalizePeriod(point.dev_period), point[valueKey]]),
  );

  return {
    name,
    data: xAxisData.map((period) => {
      const rawValue = pointMap.get(period);

      return rawValue == null ? null : valueTransformer(rawValue);
    }),
    showSymbol: false,
  };
};

const getXAxisData = (...seriesGroups) =>
  [
    ...new Set(
      seriesGroups.flat().map((item) => normalizePeriod(item.dev_period)),
    ),
  ].sort((left, right) => left - right);

const buildAccidentYearLines = (
  accidentYearSeries,
  xAxisData,
  valueKey,
  valueTransformer,
) => {
  const accidentYearMap = accidentYearSeries.reduce((grouped, item) => {
    const key = String(item.accident_year);

    if (!grouped.has(key)) {
      grouped.set(key, []);
    }

    grouped.get(key).push(item);
    return grouped;
  }, new Map());

  return [...accidentYearMap.entries()]
    .sort((left, right) => Number(left[0]) - Number(right[0]))
    .map(([year, points]) =>
      buildSeriesData(points, xAxisData, valueKey, year, valueTransformer),
    );
};

const buildComparisonLines = (
  seriesConfig,
  xAxisData,
  valueKey,
  valueTransformer,
) =>
  seriesConfig
    .map(({ name, points }) =>
      buildSeriesData(points, xAxisData, valueKey, name, valueTransformer),
    )
    .filter((series) => series.data.some((value) => value != null));

const transformPercentageDevelopedGraph = (graph = {}) => {
  const accidentYearSeries = graph.by_accident_year || [];
  const selectedSeries = graph.selected_percentage_developed || [];
  const automatedSeries = graph.automated_percentage_developed || [];
  const benchmarkSeries = graph.benchmark_percentage_developed || [];
  const priorSeries = graph.prior_selected_percentage_developed || [];

  const xAxisData = getXAxisData(
    accidentYearSeries,
    selectedSeries,
    automatedSeries,
    benchmarkSeries,
    priorSeries,
  );
  const valueTransformer = (value) => Number(value) * 100;

  const yearLines = buildAccidentYearLines(
    accidentYearSeries,
    xAxisData,
    "percentage_developed",
    valueTransformer,
  );

  const comparisonLines = buildComparisonLines(
    [
      { name: "Prior", points: priorSeries },
      { name: "Benchmark", points: benchmarkSeries },
      { name: "Automated", points: automatedSeries },
      { name: "Current", points: selectedSeries },
    ],
    xAxisData,
    "percentage_developed",
    valueTransformer,
  );

  return {
    xAxisData,
    seriesData: [...yearLines, ...comparisonLines],
    yAxisName: "Percentage Developed (%)",
    tooltipFormatter: (value) => `${Number(value).toFixed(2)}%`,
  };
};

const transformLdfProgressionGraph = (graph = {}) => {
  const accidentYearSeries = graph.cdf_by_accident_year || [];
  const selectedSeries = graph.selected_cdf || [];
  const automatedSeries = graph.automated_cdf || [];
  const benchmarkSeries = graph.benchmark_cdf || [];
  const priorSeries = graph.prior_selected_cdf || [];
  const valueTransformer = (value) => Number(value);

  const xAxisData = getXAxisData(
    accidentYearSeries,
    selectedSeries,
    automatedSeries,
    benchmarkSeries,
    priorSeries,
  );

  const yearLines = buildAccidentYearLines(
    accidentYearSeries,
    xAxisData,
    "cdf",
    valueTransformer,
  );

  const comparisonLines = buildComparisonLines(
    [
      { name: "Prior", points: priorSeries },
      { name: "Benchmark", points: benchmarkSeries },
      { name: "Automated", points: automatedSeries },
      { name: "Current", points: selectedSeries },
    ],
    xAxisData,
    "cdf",
    valueTransformer,
  );

  return {
    xAxisData,
    seriesData: [...yearLines, ...comparisonLines],
    yAxisName: "CDF",
    tooltipFormatter: (value) => Number(value).toFixed(1),
  };
};

const buildLdfProgressionMetrics = (graph = {}) => {
  const getLastCdf = (points = []) => {
    if (!points.length) {
      return 0;
    }
    const lastPoint = points[points.length - 1];
    return lastPoint?.cdf ?? 0;
  };

  return [
    {
      scenario: "Current Selected",
      goodness_of_fit: getLastCdf(graph.selected_cdf),
    },
    {
      scenario: "Prior Selected",
      goodness_of_fit: getLastCdf(graph.prior_selected_cdf),
    },
    {
      scenario: "Benchmark",
      goodness_of_fit: 0,
    },
    {
      scenario: "Automated",
      goodness_of_fit: 0,
    },
  ];
};

const fetchCheckFitData = async (selectedGraph, filterOptions) => {
  const payload = mapOptionsToApiPayload(filterOptions);
  const apiUrl =
    selectedGraph === CHECK_FIT_GRAPH_OPTIONS.LDF_PROGRESSION
      ? LDF_PROGRESSION_API_URL
      : PERCENTAGE_DEVELOPED_API_URL;

  let response = await fetch(apiUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!response.ok && (response.status === 405 || response.status === 415)) {
    response = await fetch(apiUrl);
  }

  if (!response.ok) {
    throw new Error("Failed to load check fit graph");
  }

  const result = await response.json();

  if (selectedGraph === CHECK_FIT_GRAPH_OPTIONS.LDF_PROGRESSION) {
    const ldfProgressionGraph = result?.data?.ldf_progression_graph;

    return {
      metrics:
        result?.data?.metrics ||
        (ldfProgressionGraph ? buildLdfProgressionMetrics(ldfProgressionGraph) : []),
      chart: ldfProgressionGraph || null,
    };
  }

  const percentageDevelopedGraph = result?.data?.percentage_developed_graph;

  return {
    metrics:
      percentageDevelopedGraph?.metrics || result?.data?.metrics || [],
    chart: percentageDevelopedGraph || null,
  };
};

const CheckFit = ({ filterOptions = {} }) => {
  const [selectedGraph, setSelectedGraph] = useState(
    CHECK_FIT_GRAPH_OPTIONS.PERCENTAGE_DEVELOPED,
  );
  const [graphData, setGraphData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    console.log("Check Fit panel filters:", filterOptions);
  }, [filterOptions]);

  useEffect(() => {
    let isMounted = true;

    const loadGraph = async () => {
      setLoading(true);
      setError(null);

      try {
        const nextGraphData = await fetchCheckFitData(
          selectedGraph,
          filterOptions,
        );

        if (isMounted) {
          setGraphData(nextGraphData);
        }
      } catch (fetchError) {
        if (isMounted) {
          setGraphData(null);
          setError(fetchError.message || "Failed to load check fit graph.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadGraph();

    return () => {
      isMounted = false;
    };
  }, [filterOptions, selectedGraph]);

  const chartConfig = useMemo(() => {
    if (!graphData?.chart) {
      return {
        xAxisData: [],
        seriesData: [],
        yAxisName: "",
        tooltipFormatter: (value) => value,
      };
    }

    if (selectedGraph === CHECK_FIT_GRAPH_OPTIONS.LDF_PROGRESSION) {
      return transformLdfProgressionGraph(graphData.chart);
    }

    return transformPercentageDevelopedGraph(graphData.chart);
  }, [graphData, selectedGraph]);

  const METRIC_SCENARIO_ORDER = [
    "Current Selected",
    "Prior Selected",
    "Benchmark",
    "Automated",
  ];

  const metricsRowData = useMemo(
    () =>
      (graphData?.metrics || [])
        .map((metric) => ({
          ...metric,
          goodness_of_fit:
            selectedGraph === CHECK_FIT_GRAPH_OPTIONS.LDF_PROGRESSION &&
            (metric?.scenario === "Benchmark" ||
              metric?.scenario === "Automated")
              ? 0
              : metric?.goodness_of_fit,
        }))
        .sort((a, b) => {
          const aIndex = METRIC_SCENARIO_ORDER.indexOf(a.scenario);
          const bIndex = METRIC_SCENARIO_ORDER.indexOf(b.scenario);
          const aOrder = aIndex === -1 ? METRIC_SCENARIO_ORDER.length : aIndex;
          const bOrder = bIndex === -1 ? METRIC_SCENARIO_ORDER.length : bIndex;
          return aOrder - bOrder;
        }),
    [graphData, selectedGraph],
  );

  const metricsColumnDefs = useMemo(
    () => [
      {
        field: "scenario",
        headerName: "Scenario",
        minWidth: 180,
      },
      {
        field: "goodness_of_fit",
        headerName: "Goodness of Fit",
        minWidth: 160,
        valueFormatter: ({ value }) =>
          value == null || value === "" ? "" : Number(value).toFixed(2),
      },
    ],
    [],
  );

  const metricsDefaultColDef = useMemo(
    () => ({
      resizable: true,
      sortable: true,
      filter: false,
      flex: 1,
    }),
    [],
  );

  return (
    <div className="flex flex-column gap-2 p-2">
      <div className="flex flex-row gap-2">
        
          <RadioButton
            inputId="percentage-developed"
            name="check-fit-graph"
            value={CHECK_FIT_GRAPH_OPTIONS.PERCENTAGE_DEVELOPED}
            checked={
              selectedGraph === CHECK_FIT_GRAPH_OPTIONS.PERCENTAGE_DEVELOPED
            }
            onChange={(event) => setSelectedGraph(event.value)}
          />
          <label htmlFor="percentage-developed">Percentage Developed</label>
          <RadioButton
            inputId="ldf-progression"
            name="check-fit-graph"
            value={CHECK_FIT_GRAPH_OPTIONS.LDF_PROGRESSION}
            checked={selectedGraph === CHECK_FIT_GRAPH_OPTIONS.LDF_PROGRESSION}
            onChange={(event) => setSelectedGraph(event.value)}
          />
          <label htmlFor="ldf-progression">Ldf Progression</label>

      </div>

      <div className="flex flex-column gap-2">
        <div className="checkfit-chart-area">
          {loading ? (
            <div>
              {selectedGraph === CHECK_FIT_GRAPH_OPTIONS.LDF_PROGRESSION
                ? "Loading Ldf progression chart..."
                : "Loading percentage developed chart..."}
            </div>
          ) : null}

          {error ? <div>{error}</div> : null}

          {!loading && !error && chartConfig.seriesData.length > 0 ? (
            <div className="checkfit-chart-canvas-wrapper">
              <LineChartGeneric
                xAxisData={chartConfig.xAxisData}
                seriesData={chartConfig.seriesData}
                xAxisName="Development Period"
                yAxisName={chartConfig.yAxisName}
                legend={{ type: "scroll", top: 8 }}
                tooltip={{
                  valueFormatter: chartConfig.tooltipFormatter,
                }}
              />
            </div>
          ) : null}

          {!loading && !error && chartConfig.seriesData.length === 0 ? (
            <div>
              {selectedGraph === CHECK_FIT_GRAPH_OPTIONS.LDF_PROGRESSION
                ? "No Ldf progression data available."
                : "No percentage developed data available."}
            </div>
          ) : null}
        </div>

        {!loading && !error && metricsRowData.length > 0 ? (
          <GenericAgGrid
            rowData={metricsRowData}
            columnDefs={metricsColumnDefs}
            defaultColDef={metricsDefaultColDef}
            domLayout="autoHeight"
          />
        ) : null}
        <div>
          <Button label="Submit" onClick={() => console.log("Exporting...")} />
        </div>
      </div>
    </div>
  );
};

export default CheckFit;
