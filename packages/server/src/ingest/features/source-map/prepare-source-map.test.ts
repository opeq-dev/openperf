import { describe, expect, it } from "bun:test";

import { prepareSourceMap } from "./prepare-source-map";

describe("prepareSourceMap", () => {
  it("should store each upload under a new key of its project with its size and digest", () => {
    const content = new TextEncoder().encode("{}");
    const first = prepareSourceMap({ content, file: "~/app.js", projectId: "p1" });
    const second = prepareSourceMap({ content, file: "~/app.js", projectId: "p1" });

    expect(first).toEqual({
      id: first.id,
      file: "~/app.js",
      storageKey: `source-maps/p1/${first.id}.map`,
      size: 2,
      sha256: "44136fa355b3678a1146ad16f7e8649e94fb4fc21fe77e8310c060f61caaff8a",
    });
    expect(second.storageKey).not.toBe(first.storageKey);
  });
});
