import { describe, expect, it } from "vite-plus/test";

import { splitReplayFrames } from "./splitReplayFrames";

describe("splitReplayFrames", () => {
  it("should cut length-prefixed frames apart and ignore a trailing partial prefix", () => {
    const frames = splitReplayFrames(
      new Uint8Array([0, 0, 0, 2, 7, 8, 0, 0, 0, 0, 0, 0, 0, 1, 9, 0, 0]),
    );

    expect(frames.map((frame) => Array.from(frame))).toEqual([[7, 8], [], [9]]);
  });
});
