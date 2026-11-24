import { describe, expect, it } from "bun:test";

import { createTraceparent } from "../libs/api";
import { requestApp } from "../libs/apps";
import { runCompose } from "../libs/stack";
import { waitForError, waitForTrace } from "../libs/telemetry";
import { BUN_APP_URL, NODE_APP_URL } from "../testing/constants";
import { getE2eContext } from "../testing/get-e2e-context";

describe("node express app", () => {
  it("should record a server span with route and resource attributes when a request is traced", async () => {
    const { traceId, traceparent } = createTraceparent();
    await requestApp({ baseUrl: NODE_APP_URL, path: "/users/42", traceparent });

    const trace = await waitForTrace(traceId, ({ spans }) =>
      spans.some((span) => span.kind === "server"),
    );

    expect(trace.spans.find((span) => span.kind === "server")).toMatchObject({
      projectId: getE2eContext().projects.node.id,
      environment: "e2e",
      httpRoute: "/users/:id",
      httpStatusCode: 200,
      resourceAttributes: { "service.version": getE2eContext().release },
    });
  });

  it("should link a captured exception to its trace and error group", async () => {
    const { traceId, traceparent } = createTraceparent();
    const id = crypto.randomUUID();
    await requestApp({ baseUrl: NODE_APP_URL, path: `/error/${id}`, traceparent });

    const { errors } = await waitForTrace(traceId, (trace) =>
      trace.errors.some((error) => error.groupId !== null),
    );

    expect(errors).toMatchObject([
      {
        message: `node captured ${id}`,
        handled: true,
        projectId: getE2eContext().projects.node.id,
      },
    ]);
    expect(errors[0]?.stack).toContain("app.ts");
  });

  it("should report an error thrown by a route handler", async () => {
    const { traceId, traceparent } = createTraceparent();
    const id = crypto.randomUUID();
    await requestApp({ baseUrl: NODE_APP_URL, path: `/throw/${id}`, traceparent });

    const { errors } = await waitForTrace(traceId, (trace) => trace.errors.length > 0);

    expect(errors).toMatchObject([
      { message: `node thrown ${id}`, projectId: getE2eContext().projects.node.id },
    ]);
  });

  it("should attach application logs to the trace", async () => {
    const { traceId, traceparent } = createTraceparent();
    const id = crypto.randomUUID();
    await requestApp({ baseUrl: NODE_APP_URL, path: `/log/${id}`, traceparent });

    const { logs } = await waitForTrace(traceId, (trace) => trace.logs.length > 0);

    expect(logs).toMatchObject([
      { body: `node log ${id}`, projectId: getE2eContext().projects.node.id },
    ]);
  });

  it("should join spans from both services into one trace when node calls bun", async () => {
    const { traceId, traceparent } = createTraceparent();
    await requestApp({ baseUrl: NODE_APP_URL, path: "/chain", traceparent });
    await fetch(`${BUN_APP_URL}/flush`, { method: "POST" });

    const expected = [
      `${getE2eContext().projects.node.id}:server`,
      `${getE2eContext().projects.node.id}:client`,
      `${getE2eContext().projects.bun.id}:server`,
    ];
    const { spans } = await waitForTrace(traceId, (trace) =>
      expected.every((key) => trace.spans.some((span) => `${span.projectId}:${span.kind}` === key)),
    );

    expect(spans.map((span) => `${span.projectId}:${span.kind}`)).toEqual(
      expect.arrayContaining(expected),
    );
  });

  it("should flush a fatal error before the process exits on an uncaught exception", async () => {
    const id = crypto.randomUUID();
    const { exitCode } = await runCompose([
      "--profile",
      "apps",
      "run",
      "--rm",
      "--no-deps",
      "node-app",
      "node",
      "--import",
      "./instrument.ts",
      "crash.ts",
      id,
    ])
      .nothrow()
      .quiet();

    expect(exitCode).toBe(1);
    expect(await waitForError(`node crashed ${id}`)).toMatchObject({
      level: "fatal",
      handled: false,
      projectId: getE2eContext().projects.node.id,
    });
  });
});
