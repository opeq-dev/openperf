import { afterAll, afterEach, describe, expect, it, vi } from "bun:test";

import { checkHealth } from "./check-health";
import { serveHealth } from "./serve-health";

const exitable: { exit: (code?: number) => void } = process;
let healthy = true;

const server = serveHealth({
  port: 0,
  healthz: () => Promise.resolve(Response.json({ status: "ok" }, { status: healthy ? 200 : 503 })),
});

afterEach(() => {
  healthy = true;
  vi.restoreAllMocks();
});

afterAll(async () => {
  await server.stop(true);
});

describe("checkHealth", () => {
  it.each([
    { name: "ok", status: true, expected: 0 },
    { name: "unhealthy", status: false, expected: 1 },
  ])("should exit $expected when the health endpoint is $name", async ({ status, expected }) => {
    healthy = status;
    const exit = vi.spyOn(exitable, "exit").mockImplementation(() => undefined);

    await checkHealth({ defaultPort: server.port ?? 0, env: {} });

    expect(exit.mock.calls).toEqual([[expected]]);
  });

  it("should prefer PORT over defaultPort and probe the given path", async () => {
    const exit = vi.spyOn(exitable, "exit").mockImplementation(() => undefined);

    await checkHealth({
      defaultPort: 1,
      env: { PORT: String(server.port) },
      path: "/health/live",
    });

    expect(exit.mock.calls).toEqual([[0]]);
  });

  it("should exit 1 when the health endpoint is unreachable", async () => {
    const exit = vi.spyOn(exitable, "exit").mockImplementation(() => undefined);

    await checkHealth({ defaultPort: 1, env: { PORT: "invalid" } });

    expect(exit.mock.calls).toEqual([[1]]);
  });
});
