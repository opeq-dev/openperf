import { afterEach, describe, expect, it } from "bun:test";

import { ATTR_URL_PATH, OPENPERF_ATTR } from "@openperf/shared/attributes";

import { HistoryObserver } from "../history";
import { createTestClient, registerDom } from "../testing";
import { trackNavigations } from "./track-navigations";

registerDom();

let history: HistoryObserver | undefined;

describe("trackNavigations", () => {
  afterEach(() => {
    history?.disconnect();
    globalThis.history.replaceState(null, "", "/");
  });

  it("should start a navigation transaction when the app pushes a new path", async () => {
    const { client, readExport } = createTestClient();
    history = new HistoryObserver();
    trackNavigations({ client, history });

    globalThis.history.pushState(null, "", "/settings");
    client.getActiveSpan()?.end();
    const { spans } = await readExport();

    expect(spans.map((span) => [span.op, span.urlPath])).toEqual([["navigation", "/settings"]]);
  });

  it("should move the open transaction to the new path when the app redirects with replaceState", async () => {
    const { client, readExport } = createTestClient();
    history = new HistoryObserver();
    trackNavigations({ client, history });
    const pageload = client.startTransaction({
      attributes: { [ATTR_URL_PATH]: "/", [OPENPERF_ATTR.op]: "pageload" },
      name: "/",
      startTimeMs: performance.timeOrigin,
    });

    globalThis.history.replaceState(null, "", "/login");
    pageload.end();
    const { spans } = await readExport();

    expect(spans.map((span) => [span.op, span.urlPath])).toEqual([["pageload", "/login"]]);
  });

  it("should move the open transaction to the new path when the app pushes it without any input", async () => {
    const { client, readExport } = createTestClient();
    history = new HistoryObserver();
    trackNavigations({ client, history });
    const pageload = client.startTransaction({
      attributes: { [ATTR_URL_PATH]: "/", [OPENPERF_ATTR.op]: "pageload" },
      name: "/",
      startTimeMs: performance.timeOrigin,
    });

    globalThis.history.pushState(null, "", "/login");
    pageload.end();
    const { spans } = await readExport();

    expect(spans.map((span) => [span.op, span.urlPath])).toEqual([["pageload", "/login"]]);
  });

  it.each(["click", "keydown", "pointerdown", "submit"])(
    "should start a navigation when the app pushes a path after a %s",
    async (type) => {
      const { client, readExport } = createTestClient();
      history = new HistoryObserver();
      trackNavigations({ client, history });
      client.startTransaction({
        attributes: { [ATTR_URL_PATH]: "/", [OPENPERF_ATTR.op]: "pageload" },
        name: "/",
        startTimeMs: performance.timeOrigin,
      });

      document.body.dispatchEvent(new Event(type, { bubbles: true }));
      globalThis.history.pushState(null, "", "/settings");
      client.getActiveSpan()?.end();
      const { spans } = await readExport();

      expect(spans.map((span) => [span.op, span.urlPath])).toEqual([
        ["pageload", "/"],
        ["navigation", "/settings"],
      ]);
    },
  );

  it("should start a navigation transaction when the app redirects with replaceState and no transaction is open", async () => {
    const { client, readExport } = createTestClient();
    history = new HistoryObserver();
    trackNavigations({ client, history });

    globalThis.history.replaceState(null, "", "/login");
    client.getActiveSpan()?.end();
    const { spans } = await readExport();

    expect(spans.map((span) => [span.op, span.urlPath])).toEqual([["navigation", "/login"]]);
  });
});
