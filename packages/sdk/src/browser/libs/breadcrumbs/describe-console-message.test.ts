import { describe, expect, it, vi } from "vite-plus/test";

import { MAX_CONSOLE_MESSAGE_LENGTH } from "./constants";
import { describeConsoleMessage } from "./describe-console-message";

describe("describeConsoleMessage", () => {
  it("should join strings as they are and describe objects and errors as JSON-like text", () => {
    expect(
      describeConsoleMessage([
        "order",
        { id: 42, items: ["a"], nested: { deep: { deeper: { deepest: 1 } } } },
        new TypeError("x is undefined"),
      ]),
    ).toBe(
      'order {"id":42,"items":["a"],"nested":{"deep":{"deeper":[Object]}}} TypeError: x is undefined',
    );
  });

  it("should describe properties without running getters or proxy get traps", () => {
    const get = vi.fn<typeof Reflect.get>(Reflect.get);
    const state = new Proxy({ cart: { items: [1, 2] } }, { get });
    const lazy = {
      get total(): number {
        throw new Error("getter ran");
      },
    };

    expect(describeConsoleMessage([state, lazy])).toBe(
      '{"cart":{"items":[1,2]}} {"total":[Getter]}',
    );
    expect(get).not.toHaveBeenCalled();
  });

  it("should describe binary data by its type and length without reading it", () => {
    expect(describeConsoleMessage([new Uint8Array(3_000_000), new Float32Array(4)])).toBe(
      "Uint8Array(3000000) Float32Array(4)",
    );
  });

  it("should describe values whose serialization throws instead of throwing", () => {
    const hostile = new Proxy(
      {},
      {
        ownKeys: () => {
          throw new Error("keys failed");
        },
      },
    );
    const circular: Record<string, unknown> = {};
    circular.self = circular;
    const bare = {};
    Reflect.setPrototypeOf(circular, null);
    Reflect.setPrototypeOf(bare, null);

    expect(describeConsoleMessage([hostile, circular, bare])).toBe(
      '[unserializable] {"self":{"self":{"self":[Object]}}} {}',
    );
  });

  it("should stop describing once the message budget is spent", () => {
    const message = describeConsoleMessage([
      Array.from({ length: 100_000 }, (_, index) => ({ index, label: "x".repeat(50) })),
    ]);

    expect(message.length).toBeLessThanOrEqual(MAX_CONSOLE_MESSAGE_LENGTH);
  });
});
