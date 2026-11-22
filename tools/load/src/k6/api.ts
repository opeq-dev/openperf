import http, { type RefinedResponse, type ResponseType } from "k6/http";
import { Counter, Trend } from "k6/metrics";
import type { Options } from "k6/options";

const HOUR_MS = 3_600_000;

const RANGES_MS = [HOUR_MS, 24 * HOUR_MS, 7 * 24 * HOUR_MS];

const SHIFT_LIMIT_MINUTES = 1440;

const headers = {
  Cookie: __ENV.LOAD_API_COOKIE ?? "",
  "X-Organization-Id": __ENV.LOAD_ORGANIZATION_ID ?? "",
};

const limited = new Counter("load_api_limited");

const toEndpoint = (name: string) => ({
  duration: new Trend(`load_api_duration_${name}`, true),
  failed: new Counter(`load_api_failed_${name}`),
});

const endpoints = {
  errorsList: toEndpoint("errors_list"),
  errorsSeries: toEndpoint("errors_series"),
  errorDetail: toEndpoint("error_detail"),
  errorOccurrence: toEndpoint("error_occurrence"),
  errorStats: toEndpoint("error_stats"),
  errorSeries: toEndpoint("error_series"),
  tracesList: toEndpoint("traces_list"),
  traceDetail: toEndpoint("trace_detail"),
  largeTraceDetail: toEndpoint("large_trace_detail"),
  logsList: toEndpoint("logs_list"),
  backendOverview: toEndpoint("backend_overview"),
};

export const options: Options = {
  discardResponseBodies: true,
  summaryTrendStats: ["med", "p(95)", "p(99)", "count"],
  scenarios: {
    reads: {
      executor: "constant-arrival-rate",
      rate: Number(__ENV.LOAD_RATE),
      timeUnit: "1s",
      duration: `${__ENV.LOAD_DURATION_SECONDS}s`,
      preAllocatedVUs: 50,
      maxVUs: 500,
    },
  },
};

type Query = Record<string, number | string>;

interface Read {
  endpoint: ReturnType<typeof toEndpoint>;
  path: string;
  query: Query;
}

interface SetupData {
  errorGroupIds: string[];
  largeTraceId: string;
  projectId: string;
  traceIds: string[];
}

const toUrl = (path: string, query: Query) =>
  `${__ENV.LOAD_API_URL}/api/v1${path}?${Object.entries(query)
    .map(([name, value]) => `${name}=${encodeURIComponent(value)}`)
    .join("&")}`;

const pick = <Item>(items: readonly Item[]) => {
  const item = items[Math.floor(Math.random() * items.length)];

  if (item === undefined) {
    throw new Error("Nothing to pick from");
  }

  return item;
};

const toWindow = (rangeMs: number, shiftMs: number) => ({
  from: new Date(Date.now() - shiftMs - rangeMs).toISOString(),
  to: new Date(Date.now() - shiftMs).toISOString(),
});

const pickWindow = () =>
  toWindow(
    pick(RANGES_MS),
    Math.random() < 0.5 ? 0 : Math.ceil(Math.random() * SHIFT_LIMIT_MINUTES) * 60_000,
  );

const record = (
  { duration, failed }: Read["endpoint"],
  response: RefinedResponse<ResponseType | undefined> | undefined,
) => {
  if (response) {
    duration.add(response.timings.duration);
  }

  if (response?.status === 429) {
    limited.add(1);
  } else if (response?.status !== 200) {
    failed.add(1);
  }
};

const view = (projectId: string, reads: readonly Read[]) => {
  const responses = http.batch(
    reads.map(({ path, query }) => ({
      method: "GET",
      url: toUrl(path, { ...query, projectIds: projectId }),
      params: { headers },
    })),
  );

  reads.forEach(({ endpoint }, index) => record(endpoint, responses[index]));
};

const viewErrors = ({ projectId }: SetupData) => {
  const window = pickWindow();

  view(projectId, [
    { endpoint: endpoints.errorsList, path: "/errors", query: { ...window, limit: 50 } },
    { endpoint: endpoints.errorsSeries, path: "/errors/series", query: window },
  ]);
};

const viewError = ({ errorGroupIds, projectId }: SetupData) => {
  const window = pickWindow();
  const path = `/errors/${pick(errorGroupIds)}`;

  view(projectId, [
    { endpoint: endpoints.errorDetail, path, query: {} },
    { endpoint: endpoints.errorOccurrence, path: `${path}/occurrence`, query: window },
    { endpoint: endpoints.errorStats, path: `${path}/stats`, query: window },
    { endpoint: endpoints.errorSeries, path: `${path}/series`, query: { ...window, buckets: 80 } },
  ]);
};

const viewTraces = ({ projectId }: SetupData) =>
  view(projectId, [
    { endpoint: endpoints.tracesList, path: "/traces", query: { ...pickWindow(), limit: 50 } },
  ]);

const viewTrace = ({ projectId, traceIds }: SetupData) =>
  view(projectId, [
    { endpoint: endpoints.traceDetail, path: `/traces/${pick(traceIds)}`, query: {} },
  ]);

const viewLargeTrace = ({ largeTraceId, projectId }: SetupData) =>
  view(projectId, [
    { endpoint: endpoints.largeTraceDetail, path: `/traces/${largeTraceId}`, query: {} },
  ]);

const viewLogs = ({ projectId }: SetupData) =>
  view(projectId, [
    { endpoint: endpoints.logsList, path: "/logs", query: { ...pickWindow(), limit: 100 } },
  ]);

const viewBackend = ({ projectId }: SetupData) =>
  view(projectId, [
    {
      endpoint: endpoints.backendOverview,
      path: "/performance/backend/overview",
      query: pickWindow(),
    },
  ]);

const pages = [
  ...Array.from({ length: 5 }, () => viewErrors),
  ...Array.from({ length: 4 }, () => viewError),
  ...Array.from({ length: 4 }, () => viewTraces),
  ...Array.from({ length: 2 }, () => viewTrace),
  viewLargeTrace,
  ...Array.from({ length: 2 }, () => viewLogs),
  ...Array.from({ length: 2 }, () => viewBackend),
];

interface ListValuesParams {
  path: string;
  query: Query;
  selector: string;
}

const listValues = ({ path, query, selector }: ListValuesParams) => {
  const response = http.get(toUrl(path, query), { headers, responseType: "text" });

  if (response.status !== 200) {
    throw new Error(`GET ${path} answered ${response.status}: ${response.body}`);
  }

  return [response.json(selector)].flat().map(String);
};

export const setup = (): SetupData => {
  const [projectId] = listValues({
    path: "/projects",
    query: {},
    selector: `#(dsn=="${__ENV.LOAD_PROJECT_KEY}")#.id`,
  });

  if (projectId === undefined) {
    throw new Error("The organization has no project with the ingest key");
  }

  const scope = { ...toWindow(Math.max(...RANGES_MS), 0), projectIds: projectId };
  const errorGroupIds = listValues({
    path: "/errors",
    query: { ...scope, limit: 50 },
    selector: "data.#.id",
  });
  const [largeTraceId] = listValues({
    path: "/traces",
    query: { ...scope, name: __ENV.LOAD_LARGE_TRACE_NAME ?? "", limit: 1 },
    selector: "data.#.traceId",
  });
  const traceIds = listValues({
    path: "/traces",
    query: { ...scope, limit: 50 },
    selector: "data.#.traceId",
  }).filter((traceId) => traceId !== largeTraceId);

  if (errorGroupIds.length === 0 || traceIds.length === 0 || largeTraceId === undefined) {
    throw new Error("The project has no error groups, no traces or no large trace to read");
  }

  return { projectId, errorGroupIds, traceIds, largeTraceId };
};

export default (data: SetupData) => pick(pages)(data);

export const handleSummary = (data: unknown) => ({
  [__ENV.LOAD_SUMMARY_PATH ?? ""]: JSON.stringify(data),
});
