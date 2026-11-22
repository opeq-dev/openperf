import { parseStackTrace } from "@openperf/stacktrace";
import { describe, expect, it } from "vite-plus/test";

import { createCulprit } from "./create-culprit";

const stackWith = (id: string) =>
  [
    `Error: order ${id} not found`,
    `    at loadOrder (/srv/app/orders.ts:${id.length}:7)`,
    "    at handler (/srv/app/routes.ts:88:12)",
  ].join("\n");

const culpritOf = (stack: null | string, transaction: null | string = null) => {
  return createCulprit({ frames: parseStackTrace(stack ?? "").frames, transaction });
};

describe("createCulprit", () => {
  it("should name the first frame's function and file without line and column", () => {
    expect(culpritOf(stackWith("1"))).toBe("loadOrder (/srv/app/orders.ts)");
  });

  it("should name the first application frame when library frames sit above it", () => {
    expect(
      culpritOf(
        [
          "Error: x",
          "    at wrap (/srv/app/node_modules/lib/index.js:1:1)",
          "    at loadOrder (/srv/app/orders.ts:4:7)",
        ].join("\n"),
      ),
    ).toBe("loadOrder (/srv/app/orders.ts)");
  });

  it("should name the first frame when every frame is library code", () => {
    expect(culpritOf("Error: x\n    at wrap (/srv/app/node_modules/lib/index.js:1:1)")).toBe(
      "wrap (/srv/app/node_modules/lib/index.js)",
    );
  });

  it("should name the file alone when the frame has no function", () => {
    expect(culpritOf("Error: x\n    at /srv/app/main.ts:3:1")).toBe("/srv/app/main.ts");
  });

  it("should fall back to the transaction when no frame can be parsed", () => {
    expect(culpritOf("Something went wrong", "/checkout")).toBe("/checkout");
    expect(culpritOf(null, "/checkout")).toBe("/checkout");
  });

  it("should name the class and the method of a jvm frame", () => {
    expect(
      culpritOf("java.lang.IllegalStateException: x\n\tat com.shop.Orders.load(Orders.java:42)"),
    ).toBe("com.shop.Orders.load (com/shop/Orders.java)");
  });

  it("should name the method alone when the frame has no file", () => {
    expect(
      culpritOf("java.lang.IllegalStateException: x\n\tat com.shop.Orders.load(Native Method)"),
    ).toBe("com.shop.Orders.load");
  });

  it("should name the file alone when the go function line does not parse", () => {
    expect(
      culpritOf(["panic: boom", "goroutine 1 [running]:", "\t/app/orders.go:42"].join("\n")),
    ).toBe("/app/orders.go");
  });
});
