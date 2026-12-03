import { describe, expect, it } from "bun:test";

import { GIBIBYTE } from "../../constants";
import { choosePreset } from "./choose-preset";

describe("choosePreset", () => {
  it.each([
    { memory: 2, preset: undefined },
    { memory: 3.8, preset: "dev" },
    { memory: 8, preset: "dev" },
    { memory: 15.6, preset: "prod" },
    { memory: 128, preset: "prod" },
  ])("should choose $preset for a host with $memory GiB of RAM", ({ memory, preset }) => {
    expect(choosePreset(memory * GIBIBYTE)).toBe(preset);
  });
});
