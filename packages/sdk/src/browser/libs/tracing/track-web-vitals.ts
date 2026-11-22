import { ATTR_URL_PATH, OPENPERF_ATTR } from "@openperf/shared/attributes";
import { type MetricType, onCLS, onFCP, onINP, onLCP, onTTFB } from "web-vitals";

import { compactAttributes } from "../../../core";
import type { BrowserClient } from "../client";
import { getRoute } from "../history";
import type { BrowserSpan } from "../spans";
import { getNowMs } from "../time";
import type { VitalsGroup } from "./types";

export interface TrackWebVitalsParams {
  client: BrowserClient;
  pageload: BrowserSpan;
}

type Metric = Pick<
  MetricType,
  "name" | "navigationId" | "navigationType" | "navigationURL" | "value"
>;

export const trackWebVitals = ({ client, pageload }: TrackWebVitalsParams): void => {
  const groups = new Map<number, VitalsGroup>();
  const sent = new Set<number>();
  const record = (metric: Metric) => {
    if (sent.has(metric.navigationId)) {
      return;
    }

    const group = groups.get(metric.navigationId) ?? {
      measurements: new Map<string, number>(),
      softUrl: metric.navigationType === "soft-navigation" ? metric.navigationURL : undefined,
    };
    group.measurements.set(
      `${OPENPERF_ATTR.measurementPrefix}${metric.name.toLowerCase()}`,
      metric.value,
    );
    groups.set(metric.navigationId, group);
  };

  onCLS(record, { reportSoftNavs: true });
  onINP(record, { reportSoftNavs: true });
  onLCP(record, { reportSoftNavs: true });
  onFCP(record);
  onTTFB(record);

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState !== "hidden") {
      return;
    }

    groups.forEach(({ measurements, softUrl }, navigationId) => {
      sent.add(navigationId);
      client
        .createSpan({
          attributes: compactAttributes({
            ...Object.fromEntries(measurements),
            [ATTR_URL_PATH]: softUrl
              ? getRoute(new URL(softUrl))
              : pageload.getAttribute(ATTR_URL_PATH),
            [OPENPERF_ATTR.op]: "web.vitals",
          }),
          kind: "internal",
          name: "web vitals",
          parent: pageload,
          startTimeMs: getNowMs(),
        })
        .end();
    });
    groups.clear();
  });
};
