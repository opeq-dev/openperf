import { afterEach, describe, expect, it, setSystemTime } from "bun:test";

import { decodeTime, isValid } from "ulid";

import { createUlid } from "./create-ulid";

afterEach(() => {
  setSystemTime();
});

describe("createUlid", () => {
  it("should create a ULID that carries the current time", () => {
    setSystemTime(new Date("2040-01-01T00:00:00.123Z"));
    const id = createUlid();
    expect(isValid(id)).toBe(true);
    expect(decodeTime(id)).toBe(Date.parse("2040-01-01T00:00:00.123Z"));
  });

  it("should keep ids of the same millisecond unique and in creation order", () => {
    setSystemTime(new Date("2040-01-01T00:00:01.000Z"));
    const ids = Array.from({ length: 5000 }, () => createUlid());
    expect(ids.every((id) => isValid(id))).toBe(true);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.toSorted()).toEqual(ids);
  });

  it("should keep ids in creation order across milliseconds", () => {
    setSystemTime(new Date("2040-01-01T00:00:02.000Z"));
    const first = createUlid();
    setSystemTime(new Date("2040-01-01T00:00:02.001Z"));
    expect(createUlid() > first).toBe(true);
  });

  it("should keep ids in creation order when the clock steps back", () => {
    setSystemTime(new Date("2040-01-01T00:00:03.000Z"));
    const first = createUlid();
    setSystemTime(new Date("2039-01-01T00:00:00.000Z"));
    const second = createUlid();
    expect(second > first).toBe(true);
    expect(decodeTime(second)).toBe(Date.parse("2040-01-01T00:00:03.000Z"));
  });
});
