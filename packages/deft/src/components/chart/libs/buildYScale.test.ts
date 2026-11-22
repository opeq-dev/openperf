import { describe, expect, it } from "vite-plus/test";

import type { BuildYScaleParams } from "./buildYScale";
import { buildYScale } from "./buildYScale";
import { getYTicks } from "./getYTicks";

const build = (params: Partial<BuildYScaleParams> & Pick<BuildYScaleParams, "scale">) =>
  buildYScale({ data: [], height: 100, keys: ["value"], stacked: false, ...params });

describe("buildYScale", () => {
  it("should use a neutral log domain for empty data", () => {
    const y = build({ scale: "log" });

    expect(y.domain()).toEqual([1, 10]);
    expect(getYTicks(y)).toEqual([1, 10]);
    expect(Number.isFinite(y(1))).toBe(true);
  });

  it("should use a neutral log domain when every value is zero", () => {
    const y = build({
      scale: "log",
      data: [
        { time: 0, value: 0 },
        { time: 1, value: 0 },
      ],
    });

    expect(y.domain()).toEqual([1, 10]);
    expect(Number.isFinite(y(0))).toBe(true);
    expect(getYTicks(y).every((tick) => Number.isFinite(tick))).toBe(true);
  });

  it("should keep a finite linear domain for empty and all-zero data", () => {
    const empty = build({ scale: "linear" });
    const zeros = build({ scale: "linear", data: [{ time: 0, value: 0 }] });

    expect(empty.domain()).toEqual([0, 1]);
    expect(zeros.domain()).toEqual([0, 1]);
    expect([...getYTicks(empty), ...getYTicks(zeros)].every((tick) => Number.isFinite(tick))).toBe(
      true,
    );
  });

  it("should include positive values below one in an automatic log domain", () => {
    const y = build({
      scale: "log",
      data: [
        { time: 0, value: 0.2 },
        { time: 1, value: 0.8 },
      ],
    });

    expect(y.domain()).toEqual([0.1, 1]);
    expect(y(0.2)).toBeGreaterThan(0);
    expect(y(0.2)).toBeLessThan(100);
    expect(getYTicks(y).length).toBeGreaterThan(0);
  });

  it("should create a valid automatic log domain for equal values", () => {
    const y = build({
      scale: "log",
      data: [
        { time: 0, value: 0.5 },
        { time: 1, value: 0.5 },
      ],
    });
    const [min, max] = y.domain();

    expect(min).toBeDefined();
    expect(max).toBeDefined();
    expect(Number.isFinite(min)).toBe(true);
    expect(Number.isFinite(max)).toBe(true);
    expect(min).toBeLessThan(max ?? Number.NaN);
    expect(getYTicks(y).length).toBeGreaterThan(0);
  });

  it("should create a valid automatic linear domain for equal values", () => {
    const y = build({
      scale: "linear",
      data: [
        { time: 0, value: 7 },
        { time: 1, value: 7 },
      ],
    });
    const [min, max] = y.domain();

    expect(min).toBe(0);
    expect(max).toBeGreaterThan(min ?? Number.NaN);
    expect(y(7)).toBeGreaterThanOrEqual(0);
    expect(y(7)).toBeLessThanOrEqual(100);
  });

  it("should preserve an explicit log domain without expansion", () => {
    const y = build({ scale: "log", data: [{ time: 0, value: 150 }], domain: [100, 200] });

    expect(y.domain()).toEqual([100, 200]);
    expect(getYTicks(y)).toEqual([100]);
  });

  it("should not expand or apply nice rounding to an explicit linear domain", () => {
    expect(
      build({ scale: "linear", data: [{ time: 0, value: 150 }], domain: [12, 87] }).domain(),
    ).toEqual([12, 87]);
  });

  it("should use the largest series value instead of the series sum when grouped", () => {
    const y = build({ scale: "linear", data: [{ time: 0, a: 60, b: 60 }], keys: ["a", "b"] });

    expect(y.domain()).toEqual([0, 60]);
    expect(y(60)).toBe(0);
  });

  it("should use the series sum when stacked", () => {
    const y = build({
      scale: "linear",
      data: [{ time: 0, a: 60, b: 60 }],
      keys: ["a", "b"],
      stacked: true,
    });

    expect(y.domain()[0]).toBe(0);
    expect(y.domain()[1]).toBeGreaterThanOrEqual(120);
    expect(y(120)).toBeGreaterThanOrEqual(0);
    expect(y(120)).toBeLessThanOrEqual(100);
  });
});

describe("getYTicks", () => {
  it("should return ticks with negative exponents", () => {
    expect(getYTicks(build({ scale: "log", domain: [0.01, 0.1] }))).toEqual([0.01, 0.1]);
  });

  it("should return finite ticks within a sub-decade log domain", () => {
    const ticks = getYTicks(build({ scale: "log", domain: [0.2, 0.8] }));

    expect(ticks.length).toBeGreaterThan(0);
    expect(ticks.every((tick) => Number.isFinite(tick) && tick >= 0.2 && tick <= 0.8)).toBe(true);
  });

  it("should not return invalid ticks for a non-positive log domain", () => {
    expect(getYTicks(build({ scale: "log", domain: [0, 10] }))).toEqual([]);
  });
});
