import { describe, expect, it } from "bun:test";

import { createTraceparent } from "../libs/api";
import { requestApp } from "../libs/apps";
import { waitForTrace } from "../libs/telemetry";
import { BUN_APP_URL } from "../testing/constants";
import { getE2eContext } from "../testing/get-e2e-context";

describe("bun server app", () => {
  it("should record a server span with route and resource attributes when a request is traced", async () => {
    const { traceId, traceparent } = createTraceparent();
    await requestApp({ baseUrl: BUN_APP_URL, path: "/users/42", traceparent });

    const trace = await waitForTrace(traceId, ({ spans }) =>
      spans.some((span) => span.kind === "server"),
    );

    expect(trace.spans.find((span) => span.kind === "server")).toMatchObject({
      projectId: getE2eContext().projects.bun.id,
      environment: "e2e",
      httpRoute: "/users/:id",
      httpStatusCode: 200,
      resourceAttributes: {
        "process.runtime.name": "bun",
        "service.version": getE2eContext().release,
      },
    });
  });

  it("should link a captured exception to its trace and error group", async () => {
    const { traceId, traceparent } = createTraceparent();
    const id = crypto.randomUUID();
    await requestApp({ baseUrl: BUN_APP_URL, path: `/error/${id}`, traceparent });

    const { errors } = await waitForTrace(traceId, (trace) =>
      trace.errors.some((error) => error.groupId !== null),
    );

    expect(errors).toMatchObject([
      { message: `bun captured ${id}`, handled: true, projectId: getE2eContext().projects.bun.id },
    ]);
    expect(errors[0]?.stack).toContain("app.ts");
  });

  it("should report an error thrown inside a Bun.serve handler", async () => {
    const { traceId, traceparent } = createTraceparent();
    const id = crypto.randomUUID();
    await requestApp({ baseUrl: BUN_APP_URL, path: `/throw/${id}`, traceparent });

    const { errors } = await waitForTrace(traceId, (trace) => trace.errors.length > 0);

    expect(errors).toMatchObject([
      { message: `bun thrown ${id}`, projectId: getE2eContext().projects.bun.id },
    ]);
  });
});
