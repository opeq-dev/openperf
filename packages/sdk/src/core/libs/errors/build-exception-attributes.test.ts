import { describe, expect, it } from "bun:test";

import {
  ATTR_EXCEPTION_MESSAGE,
  ATTR_EXCEPTION_STACKTRACE,
  ATTR_EXCEPTION_TYPE,
  OPENPERF_ATTR,
} from "@openperf/shared/attributes";

import { buildExceptionAttributes } from "./build-exception-attributes";
import { getErrorId } from "./get-error-id";

describe("buildExceptionAttributes", () => {
  it("should map an error and its context when the error is an Error", () => {
    const error = new TypeError("bad input");

    expect(buildExceptionAttributes({ error, fingerprint: "checkout", handled: false })).toEqual({
      [ATTR_EXCEPTION_TYPE]: "TypeError",
      [ATTR_EXCEPTION_MESSAGE]: "bad input",
      [ATTR_EXCEPTION_STACKTRACE]: error.stack ?? "",
      [OPENPERF_ATTR.errorId]: getErrorId(error),
      [OPENPERF_ATTR.errorHandled]: false,
      [OPENPERF_ATTR.errorFingerprint]: "checkout",
    });
    expect(buildExceptionAttributes({ error })).not.toHaveProperty(OPENPERF_ATTR.errorHandled);
  });

  it.each([
    {
      name: "a string code",
      error: Object.assign(new Error("refused"), { code: "ECONNREFUSED" }),
      type: "ECONNREFUSED",
    },
    {
      name: "a numeric code and a name",
      error: new DOMException("aborted", "AbortError"),
      type: "AbortError",
    },
    {
      name: "a numeric code and no name",
      error: { code: 401, message: "unauthorized" },
      type: "401",
    },
  ])("should use $type as the type when the error has $name", ({ error, type }) => {
    expect(buildExceptionAttributes({ error })[ATTR_EXCEPTION_TYPE]).toBe(type);
  });

  it("should use the value as the message when a primitive is thrown", () => {
    const attributes = buildExceptionAttributes({ error: "boom", handled: true });

    expect(attributes).toMatchObject({
      [ATTR_EXCEPTION_MESSAGE]: "boom",
      [OPENPERF_ATTR.errorHandled]: true,
    });
    expect(attributes).not.toHaveProperty(ATTR_EXCEPTION_TYPE);
  });

  it.each([
    {
      name: "a plain object",
      error: { status: 404, body: null },
      message: "Object thrown with keys: status, body",
    },
    { name: "an empty object", error: {}, message: "Object thrown" },
    {
      name: "an object without a prototype",
      error: { __proto__: null },
      message: "Object thrown",
    },
    { name: "a response", error: new Response(null, { status: 500 }), message: "Response thrown" },
    { name: "an event", error: new Event("error"), message: "Event thrown: error" },
  ])("should describe $name thrown without a message", ({ error, message }) => {
    expect(buildExceptionAttributes({ error })[ATTR_EXCEPTION_MESSAGE]).toBe(message);
  });

  it("should keep the code as the type when an object without a message has one", () => {
    expect(buildExceptionAttributes({ error: { code: "E_LIMIT" } })).toMatchObject({
      [ATTR_EXCEPTION_TYPE]: "E_LIMIT",
      [ATTR_EXCEPTION_MESSAGE]: "Object thrown with keys: code",
    });
  });

  it("should report the error held by an object thrown without a message", () => {
    const cause = new RangeError("out of range");

    expect(buildExceptionAttributes({ error: { cause, status: 500 } })).toMatchObject({
      [ATTR_EXCEPTION_TYPE]: "RangeError",
      [ATTR_EXCEPTION_MESSAGE]: "out of range",
      [ATTR_EXCEPTION_STACKTRACE]: cause.stack,
      [OPENPERF_ATTR.errorId]: getErrorId(cause),
    });
  });

  it("should append the chain of causes to the stack", () => {
    const root = new RangeError("out of range");
    const middle = new TypeError("bad total", { cause: root });
    const error = new Error("checkout failed", { cause: middle });

    expect(buildExceptionAttributes({ error })[ATTR_EXCEPTION_STACKTRACE]).toBe(
      [error.stack, `Caused by: ${middle.stack}`, `Caused by: ${root.stack}`].join("\n"),
    );
  });

  it("should title an error and its causes when their stacks start with a frame", () => {
    const cause = Object.assign(new TypeError("bad total"), {
      stack: "total@https://app.test/app.js:1:1",
    });
    const error = Object.assign(new Error("checkout failed", { cause }), {
      stack: "pay@https://app.test/app.js:2:1",
    });

    expect(buildExceptionAttributes({ error })[ATTR_EXCEPTION_STACKTRACE]).toBe(
      [
        "Error: checkout failed",
        "pay@https://app.test/app.js:2:1",
        "Caused by: TypeError: bad total",
        "total@https://app.test/app.js:1:1",
      ].join("\n"),
    );
  });

  it("should list the errors of an aggregate and describe a cause that is not an error", () => {
    const first = new TypeError("first");
    const error = new AggregateError([first, "second"], "all failed");

    expect(buildExceptionAttributes({ error })[ATTR_EXCEPTION_STACKTRACE]).toBe(
      [error.stack, `Caused by: ${first.stack}`, "Caused by: Error: second"].join("\n"),
    );
  });

  it("should stop after five causes when an error causes itself", () => {
    const error = new Error("loop");
    error.cause = error;

    expect(
      String(buildExceptionAttributes({ error })[ATTR_EXCEPTION_STACKTRACE]).split("Caused by: "),
    ).toHaveLength(6);
  });

  it("should keep the name and stack of an object thrown without a message", () => {
    const error = {
      errors: ["title is required"],
      name: "ValidationError",
      stack: "save@https://app.test/app.js:1:1",
    };

    expect(buildExceptionAttributes({ error })).toMatchObject({
      [ATTR_EXCEPTION_TYPE]: "ValidationError",
      [ATTR_EXCEPTION_MESSAGE]: "Object thrown with keys: errors, name, stack",
      [ATTR_EXCEPTION_STACKTRACE]: [
        "ValidationError: Object thrown with keys: errors, name, stack",
        "save@https://app.test/app.js:1:1",
        "Caused by: Error: title is required",
      ].join("\n"),
    });
  });

  it("should not repeat the title of an error that was renamed after it was created", () => {
    const cause = Object.assign(new Error("bad total"), { name: "TotalError" });
    const error = Object.assign(new Error("checkout failed", { cause }), { name: "CheckoutError" });

    expect(buildExceptionAttributes({ error })[ATTR_EXCEPTION_STACKTRACE]).toBe(
      [error.stack, `Caused by: ${cause.stack}`].join("\n"),
    );
  });
});
