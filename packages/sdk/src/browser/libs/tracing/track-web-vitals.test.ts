import { ATTR_URL_PATH } from "@openperf/shared/attributes";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import type { MetricType } from "web-vitals";

import { createTestClient } from "../testing";
import { trackWebVitals } from "./track-web-vitals";

interface Navigation {
  id: number;
  url?: string;
}

type Report = (
  metric: Pick<MetricType, "name" | "navigationId" | "navigationType" | "navigationURL" | "value">,
) => void;

const { callbacks, register } = vi.hoisted(() => {
  const registered = new Map<string, Report>();
  return {
    callbacks: registered,
    register: (name: string) => {
      return (callback: Report) => {
        registered.set(name, callback);
      };
    },
  };
});

vi.mock("web-vitals", () => {
  return {
    onCLS: register("CLS"),
    onFCP: register("FCP"),
    onINP: register("INP"),
    onLCP: register("LCP"),
    onTTFB: register("TTFB"),
  };
});

const reportOn = (navigation: Navigation) => {
  return (name: MetricType["name"], value: number) => {
    callbacks.get(name)?.({
      name,
      navigationId: navigation.id,
      navigationType: navigation.url ? "soft-navigation" : "navigate",
      navigationURL: navigation.url ?? "https://app.test/",
      value,
    });
  };
};

const report = reportOn({ id: 1 });

const reportOrder = reportOn({ id: 2, url: "https://app.test/orders/42?tab=items" });

const reportCart = reportOn({ id: 3, url: "https://app.test/cart" });

const startPageload = (client: ReturnType<typeof createTestClient>["client"]) => {
  return client.createSpan({
    attributes: { [ATTR_URL_PATH]: "/" },
    kind: "internal",
    name: "/",
    parent: undefined,
    startTimeMs: performance.timeOrigin,
  });
};

const hidePage = () => {
  Object.defineProperty(document, "visibilityState", { configurable: true, value: "hidden" });
  document.dispatchEvent(new Event("visibilitychange"));
};

describe("trackWebVitals", () => {
  afterEach(() => {
    Reflect.deleteProperty(document, "visibilityState");
  });

  it("should send one vitals span under the pageload and its current path when the page first hides", async () => {
    const { client, readExport } = createTestClient();
    const pageload = startPageload(client);
    trackWebVitals({ client, pageload });

    pageload.setAttribute(ATTR_URL_PATH, "/login");
    report("LCP", 1800);
    report("CLS", 0.05);
    hidePage();
    report("INP", 240);
    hidePage();
    const { spans } = await readExport();

    expect(spans).toHaveLength(1);
    expect(spans[0]).toMatchObject({
      measurements: { cls: 0.05, lcp: 1800 },
      op: "web.vitals",
      parentSpanId: pageload.spanId,
      transaction: "/login",
    });
  });

  it("should send the vitals of each soft navigation under its own path", async () => {
    const { client, readExport } = createTestClient();
    trackWebVitals({ client, pageload: startPageload(client) });

    report("LCP", 1800);
    report("INP", 240);
    reportOrder("LCP", 300);
    reportOrder("INP", 90);
    hidePage();
    reportOrder("INP", 400);
    reportCart("CLS", 0.2);
    hidePage();
    const { spans } = await readExport();

    expect(spans.map((span) => [span.urlPath, span.measurements])).toEqual([
      ["/", { inp: 240, lcp: 1800 }],
      ["/orders/42", { inp: 90, lcp: 300 }],
      ["/cart", { cls: 0.2 }],
    ]);
  });
});
