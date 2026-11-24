import { afterAll, beforeAll, describe, expect, it } from "bun:test";

import { type Browser, chromium } from "playwright";
import { z } from "zod";

import { createTraceparent, fetchApi } from "../libs/api";
import { collectExportedSpans, hidePage, openBrowserApp } from "../libs/browser";
import { waitForError, waitForReplay, waitForTrace } from "../libs/telemetry";
import { NODE_APP_URL, POLL_OPTIONS } from "../testing/constants";
import { getE2eContext } from "../testing/get-e2e-context";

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
      `${getE2eContext().projects.browser.id}:client`,
      `${getE2eContext().projects.node.id}:server`,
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

    const deadline = Date.now() + POLL_OPTIONS.timeout;
    let vitals = spans.find((span) => span.name === "web vitals");
    while (!vitals) {
      if (Date.now() >= deadline) {
        throw new Error("Web vitals were not exported yet");
      }
      await Bun.sleep(POLL_OPTIONS.interval);
      vitals = spans.find((span) => span.name === "web vitals");
    }
    const traceId = vitals.traceId;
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

    expect(error).toMatchObject({ handled: false, projectId: getE2eContext().projects.browser.id });
    expect(error.stack).toContain("src/main.ts");
  });

  it("should record a session replay that counts the error thrown during it", async () => {
    const context = await browser.newContext();
    const id = crypto.randomUUID();
    const page = await openBrowserApp({ context, id, replay: true });
    await page.click("h1");
    await page.click("#throw");
    await hidePage(page);
    const session = z
      .object({ id: z.string() })
      .parse(
        JSON.parse(await page.evaluate(() => sessionStorage.getItem("openperf.session") ?? "")),
      );
    const sessionId = session.id;

    const replay = await waitForReplay(sessionId, (candidate) => candidate.errorCount > 0);
    const segments = await fetchApi({
      path: `/api/v1/replays/${sessionId}/segments?from=0&to=${replay.segmentCount - 1}`,
      session: getE2eContext(),
    });
    await context.close();

    expect(replay).toMatchObject({
      environment: "e2e",
      projectId: getE2eContext().projects.browser.id,
      release: getE2eContext().release,
    });
    expect(replay.url).toContain(`id=${id}`);
    expect(segments.status).toBe(200);
    expect((await segments.arrayBuffer()).byteLength).toBeGreaterThan(4);
  });
});
