import { type Browser, chromium } from "playwright";
import { afterAll, beforeAll, describe, expect, inject, it, vi } from "vite-plus/test";

import { createTraceparent } from "../libs/api";
import { collectExportedSpans, hidePage, openBrowserApp } from "../libs/browser";
import { waitForError, waitForTrace } from "../libs/telemetry";
import { NODE_APP_URL, POLL_OPTIONS } from "../testing/constants";

describe("browser app", () => {
  let browser: Browser;

  beforeAll(async () => {
    browser = await chromium.launch();
  });

  afterAll(() => browser.close());

  it("should join the browser fetch and the backend request into one trace", async () => {
    const context = await browser.newContext();
    const id = crypto.randomUUID();
    const page = await openBrowserApp({ context, id });
    const [response] = await Promise.all([
      page.waitForResponse(`${NODE_APP_URL}/users/${id}`),
      page.click("#fetch"),
    ]);
    const traceId = (await response.request().headerValue("traceparent"))?.split("-")[1] ?? "";
    await hidePage(page);
    await fetch(`${NODE_APP_URL}/flush`, { method: "POST" });

    expect(traceId).toHaveLength(createTraceparent().traceId.length);
    const expected = [
      `${inject("e2e").projects.browser.id}:client`,
      `${inject("e2e").projects.node.id}:server`,
    ];
    const { spans } = await waitForTrace(traceId, (trace) =>
      expected.every((key) => trace.spans.some((span) => `${span.projectId}:${span.kind}` === key)),
    );
    await context.close();
    expect(spans.map((span) => `${span.projectId}:${span.kind}`)).toEqual(
      expect.arrayContaining(expected),
    );
  });

  it("should send web vitals with the page load when the page is hidden", async () => {
    const context = await browser.newContext();
    const spans = await collectExportedSpans(context);
    const page = await openBrowserApp({ context, id: crypto.randomUUID() });
    await page.click("h1");
    await hidePage(page);

    const traceId = await vi.waitFor(() => {
      const vitals = spans.find((span) => span.name === "web vitals");

      if (!vitals) {
        throw new Error("Web vitals were not exported yet");
      }

      return vitals.traceId;
    }, POLL_OPTIONS);
    const trace = await waitForTrace(traceId, (candidate) =>
      candidate.spans.some((span) => span.name === "web vitals"),
    );
    await context.close();

    expect(
      Object.keys(trace.spans.find((span) => span.name === "web vitals")?.measurements ?? {}),
    ).toEqual(expect.arrayContaining(["cls", "fcp", "lcp", "ttfb"]));
  });

  it("should symbolicate an unhandled error with the uploaded source maps", async () => {
    const context = await browser.newContext();
    const id = crypto.randomUUID();
    const page = await openBrowserApp({ context, id });
    await page.click("#throw");
    await hidePage(page);

    const error = await waitForError(`browser thrown ${id}`);
    await context.close();

    expect(error).toMatchObject({ handled: false, projectId: inject("e2e").projects.browser.id });
    expect(error.stack).toContain("src/main.ts");
  });
});
