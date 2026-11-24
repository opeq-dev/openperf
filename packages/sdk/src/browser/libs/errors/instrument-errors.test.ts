import { describe, expect, it } from "bun:test";

import { createTestClient, registerDom } from "../testing";
import { instrumentErrors } from "./instrument-errors";

registerDom();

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

  it("should capture an unhandled rejection as unhandled and name the element of a rejected event", async () => {
    const { client, readExport } = createTestClient();
    instrumentErrors(client);
    const image = document.createElement("img");
    const reason = new Event("error");
    image.dispatchEvent(reason);

    dispatchEvent(Object.assign(new Event("unhandledrejection"), { reason }));
    const { logErrors } = await readExport();

    expect(logErrors).toMatchObject([
      { handled: false, message: expect.stringMatching(/ thrown: error on img$/u) },
    ]);
  });
});
