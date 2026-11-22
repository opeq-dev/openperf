import { parseStackTrace } from "@openperf/stacktrace";
import { describe, expect, it } from "vite-plus/test";

import { createFingerprint } from "./create-fingerprint";

const stackWith = (id: string) =>
  [
    `Error: order ${id} not found`,
    `    at loadOrder (/srv/app/orders.ts:${id.length}:7)`,
    "    at handler (/srv/app/routes.ts:88:12)",
  ].join("\n");

const fingerprintOf = (
  stack: null | string,
  overrides: { message?: string; type?: string } = {},
) => {
  return createFingerprint({
    type: "TypeError",
    message: "",
    ...overrides,
    stack,
    frames: parseStackTrace(stack ?? "").frames,
  });
};

const stackAt = (location: string) =>
  `TypeError: Cannot read properties of undefined\n    at c (https://app.test${location})`;

const stackAfter = (detail: string) =>
  `Error: order failed\n${detail}\n    at loadOrder (/srv/app/orders.ts:4:7)`;

const stackThrough = (library: string) =>
  [
    "Error: x",
    `    at ${library} (/srv/app/node_modules/${library}/index.js:1:1)`,
    "    at loadOrder (/srv/app/orders.ts:4:7)",
  ].join("\n");

const stackInside = (library: string) =>
  `Error: x\n    at run (/srv/app/node_modules/${library}/index.js:1:1)`;

const javaStackIn = (method: string, line = 42) =>
  `java.lang.IllegalStateException: order 42\n\tat com.shop.Orders.${method}(Orders.java:${line})`;

const dotnetStackIn = (method: string) =>
  `System.InvalidOperationException: order 42\n   at Shop.Orders.${method}() in /src/Orders.cs:line 42`;

describe("createFingerprint", () => {
  it("should return the explicit fingerprint when a producer sends one", () => {
    expect(
      createFingerprint({
        type: "Error",
        message: "anything",
        stack: null,
        frames: [],
        explicit: "checkout-timeout",
      }),
    ).toBe("checkout-timeout");
  });

  it("should keep the fingerprint stored for an existing error", () => {
    expect(
      fingerprintOf(
        [
          "TypeError: x is undefined",
          "    at load (https://app.test/assets/main-4f9a2b1c.js:10:20)",
          "    at run (https://app.test/assets/main-4f9a2b1c.js:30:5)",
        ].join("\n"),
        { message: "x is undefined" },
      ),
    ).toBe("0eb7a343dc6fcb32cb23f91a831a18274c02a2ed32ed3cc52c86040031d94a1c");
  });

  it("should hash alike when only ids, numbers and positions differ between stacks", () => {
    const first = fingerprintOf(stackWith("42"));
    expect(first).toMatch(/^[0-9a-f]{64}$/u);
    expect(fingerprintOf(stackWith("1234567"))).toBe(first);
  });

  it("should hash differently when the exception type differs", () => {
    expect(fingerprintOf(stackWith("7"), { type: "Error" })).not.toBe(
      fingerprintOf(stackWith("7")),
    );
  });

  it("should hash alike when chrome, firefox and safari report the same frames", () => {
    const chrome = fingerprintOf(
      [
        "TypeError: Cannot read properties of undefined (reading 'total')",
        "    at Cart.render (https://app.test/assets/app.js:10:5)",
        "    at https://app.test/assets/app.js:20:7",
        "    at async Promise.all (index 0)",
      ].join("\n"),
    );

    expect(
      fingerprintOf(
        "render@https://app.test/assets/app.js:10:5\n@https://app.test/assets/app.js:20:7",
      ),
    ).toBe(chrome);
    expect(
      fingerprintOf(
        "render@https://app.test/assets/app.js:10:9\nglobal code@https://app.test/assets/app.js:20:7",
      ),
    ).toBe(chrome);
  });

  it("should hash alike when only the lines of a multi-line message differ", () => {
    expect(fingerprintOf(stackAfter("card declined"))).toBe(
      fingerprintOf(stackAfter("card expired")),
    );
  });

  it("should hash alike when only the origin serving the bundle differs", () => {
    expect(fingerprintOf("load@https://staging.app.test/assets/app.js:1:1")).toBe(
      fingerprintOf("load@https://app.test/assets/app.js?v=2:1:1"),
    );
  });

  it("should hash by application frames when library frames surround them", () => {
    expect(fingerprintOf(stackThrough("express"))).toBe(fingerprintOf(stackThrough("fastify")));
  });

  it("should hash by library frames when the stack has no application frame", () => {
    expect(fingerprintOf(stackInside("express"))).not.toBe(fingerprintOf(stackInside("fastify")));
  });

  it("should hash by the raw stack lines when no frame can be parsed", () => {
    expect(fingerprintOf(dotnetStackIn("Load"))).toBe(
      fingerprintOf(dotnetStackIn("Load").replace("order 42", "order 77")),
    );
    expect(fingerprintOf(dotnetStackIn("Load"))).not.toBe(fingerprintOf(dotnetStackIn("Save")));
  });

  it("should hash a jvm stack by its methods, whatever their lines and lambda counters", () => {
    expect(fingerprintOf(javaStackIn("load", 42))).toBe(fingerprintOf(javaStackIn("load", 57)));
    expect(fingerprintOf(javaStackIn("lambda$load$0"))).toBe(
      fingerprintOf(javaStackIn("lambda$load$3")),
    );
    expect(fingerprintOf(javaStackIn("load"))).not.toBe(fingerprintOf(javaStackIn("save")));
  });

  it("should hash jvm classes apart when only their names differ", () => {
    expect(fingerprintOf(javaStackIn("load"))).not.toBe(
      fingerprintOf(javaStackIn("load").replace("Orders.load", "Payments.load")),
    );
  });

  it("should hash by the message when the stack holds only its message line", () => {
    expect(fingerprintOf("Error: cart is empty", { message: "cart is empty" })).not.toBe(
      fingerprintOf("Error: card declined", { message: "card declined" }),
    );
  });

  it("should fall back to the normalized message when there is no stack", () => {
    expect(
      fingerprintOf(null, { message: "user 9f1c2a3b-4d5e-6f70-8192-a3b4c5d6e7f8 missing" }),
    ).toBe(fingerprintOf(null, { message: "user 00000000-1111-2222-3333-444444444444 missing" }));
  });

  it.each([
    ["/assets/main.9f2c1b3d.js:1:23456", "/assets/main.a1b2c3d4.js:2:100"],
    ["/assets/index-BwLBL6Hn.js:1:88", "/assets/index-QmNpXwVt.js:3:1201"],
  ])("should hash alike when only the bundle hash changes from %s to %s", (before, after) => {
    expect(fingerprintOf(stackAt(before))).toBe(fingerprintOf(stackAt(after)));
  });
});
