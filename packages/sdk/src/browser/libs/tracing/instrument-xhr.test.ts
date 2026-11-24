import { afterEach, beforeEach, describe, expect, it, type Mock, vi } from "bun:test";

import { ATTR_URL_FULL } from "@openperf/shared/attributes";

import { unwrapProperty } from "../../../core";
import { createTestClient, registerDom } from "../testing";
import { instrumentXhr } from "./instrument-xhr";

registerDom();

let open: Mock<XMLHttpRequest["open"]>;
let setRequestHeader: Mock<XMLHttpRequest["setRequestHeader"]>;

describe("instrumentXhr", () => {
  beforeEach(() => {
    open = vi.spyOn(XMLHttpRequest.prototype, "open").mockImplementation(() => undefined);
    vi.spyOn(XMLHttpRequest.prototype, "send").mockImplementation(() => undefined);
    setRequestHeader = vi
      .spyOn(XMLHttpRequest.prototype, "setRequestHeader")
      .mockImplementation(() => undefined);
  });

  afterEach(() => {
    unwrapProperty({ name: "open", target: XMLHttpRequest.prototype });
    unwrapProperty({ name: "send", target: XMLHttpRequest.prototype });
    vi.restoreAllMocks();
  });

  it("should end an aborted request without an error and a timed-out one as an error", async () => {
    const { client, readExport } = createTestClient();
    instrumentXhr({ client, tracePropagationTargets: [] });

    ["abort", "timeout"].forEach((type) => {
      const xhr = new XMLHttpRequest();
      xhr.open("get", `/${type}`);
      xhr.send();
      xhr.dispatchEvent(new ProgressEvent(type));
      xhr.dispatchEvent(new ProgressEvent("loadend"));
    });
    const { spans } = await readExport();

    expect(
      spans.map((span) => [span.attributes[ATTR_URL_FULL], span.httpMethod, span.status]),
    ).toEqual([
      ["https://app.test/abort", "GET", "unset"],
      ["https://app.test/timeout", "GET", "error"],
    ]);
  });

  it("should send the traceparent to the listed targets only", () => {
    const { client } = createTestClient();
    instrumentXhr({ client, tracePropagationTargets: [/^https:\/\/api\.test\//u] });

    ["https://api.test/orders", "https://cdn.test/app.js"].forEach((url) => {
      const xhr = new XMLHttpRequest();
      xhr.open("GET", url);
      xhr.send();
    });

    expect(setRequestHeader.mock.calls).toEqual([
      ["traceparent", expect.stringMatching(/^00-[\da-f]{32}-[\da-f]{16}-01$/u)],
    ]);
  });

  it("should open the request untouched when its URL cannot be parsed", () => {
    const { client } = createTestClient();
    instrumentXhr({ client, tracePropagationTargets: [] });
    const xhr = new XMLHttpRequest();

    expect(() => {
      xhr.open("GET", "http://[bad");
    }).not.toThrow();
    expect(open).toHaveBeenCalledWith("GET", "http://[bad");
  });
});
