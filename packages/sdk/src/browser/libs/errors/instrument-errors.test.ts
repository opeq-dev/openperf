import { describe, expect, it } from "vite-plus/test";

import { createTestClient } from "../testing";
import { instrumentErrors } from "./instrument-errors";

describe("instrumentErrors", () => {
  it("should capture uncaught errors as unhandled and skip cross-origin script errors without details", async () => {
    const { client, readExport } = createTestClient();
    instrumentErrors(client);

    dispatchEvent(new ErrorEvent("error", { message: "Script error." }));
    dispatchEvent(new ErrorEvent("error", { error: new TypeError("x is undefined") }));
    const { logErrors } = await readExport();

    expect(logErrors).toHaveLength(1);
    expect(logErrors[0]).toMatchObject({
      handled: false,
      message: "x is undefined",
      type: "TypeError",
    });
  });
});
