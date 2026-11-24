import { afterEach, describe, expect, it, vi } from "bun:test";

import { unwrapProperty } from "../../../core";
import { createTestClient, registerDom } from "../testing";
import { recordConsole } from "./record-console";

registerDom();

describe("recordConsole", () => {
  afterEach(() => {
    (["error", "log", "warn"] as const).forEach((name) => {
      unwrapProperty({ name, target: console });
    });
    vi.restoreAllMocks();
  });

  it("should still print the arguments when describing them throws", async () => {
    const print = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const { client, readExport } = createTestClient();
    const hostile = new Proxy(
      {},
      {
        ownKeys: () => {
          throw new Error("keys failed");
        },
      },
    );
    recordConsole(client);

    expect(() => console.warn("checkout", hostile)).not.toThrow();
    client.captureException(new Error("checkout failed"), { handled: true });
    const { logErrors } = await readExport();

    expect(print).toHaveBeenCalledWith("checkout", hostile);
    expect(logErrors[0]?.breadcrumbs).toMatchObject([
      { category: "console", level: "warn", message: "checkout [unserializable]" },
    ]);
  });
});
