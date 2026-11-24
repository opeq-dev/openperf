import { afterEach, beforeEach, describe, expect, it, onTestFinished, vi } from "bun:test";

import { registerDom } from "../testing";
import { SESSION_STORAGE_KEY } from "./constants";
import { resolveSession } from "./resolve-session";

registerDom();

const rates = { onErrorSampleRate: 0, sessionSampleRate: 1 };

describe("resolveSession", () => {
  beforeEach(() => {
    sessionStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("should start and store a session when the tab has none", () => {
    const session = resolveSession({ ...rates, nowMs: 1000 });

    expect(session).toMatchObject({
      mode: "session",
      seenAtMs: 1000,
      segment: 0,
      startedAtMs: 1000,
    });
    expect(session.id).toMatch(/^[0-9a-f]{32}$/u);
    expect(JSON.parse(sessionStorage.getItem(SESSION_STORAGE_KEY) ?? "")).toEqual(session);
  });

  it("should keep the stored session and its sampling decision on the next page", () => {
    const first = resolveSession({ ...rates, nowMs: 1000 });

    expect(resolveSession({ nowMs: 60_000, onErrorSampleRate: 0, sessionSampleRate: 0 })).toEqual({
      ...first,
      seenAtMs: 60_000,
    });
  });

  it("should keep one session for a visitor who opens a page every twenty minutes", () => {
    const first = resolveSession({ ...rates, nowMs: 0 });
    resolveSession({ ...rates, nowMs: 20 * 60 * 1000 });

    expect(resolveSession({ ...rates, nowMs: 40 * 60 * 1000 }).id).toBe(first.id);
  });

  it.each([
    { name: "30 minutes pass without activity", nowMs: 1000 + 30 * 60 * 1000 },
    { name: "the stored value is not a session", nowMs: 2000, stored: '{"id":1}' },
    { name: "the stored value is not JSON", nowMs: 2000, stored: "{" },
  ])("should start a new session when $name", ({ nowMs, stored }) => {
    const first = resolveSession({ ...rates, nowMs: 1000 });

    if (stored) {
      sessionStorage.setItem(SESSION_STORAGE_KEY, stored);
    }

    expect(resolveSession({ ...rates, nowMs }).id).not.toBe(first.id);
  });

  it("should start a new session when the stored one is an hour old", () => {
    const first = resolveSession({ ...rates, nowMs: 0 });
    sessionStorage.setItem(
      SESSION_STORAGE_KEY,
      JSON.stringify({ ...first, seenAtMs: 60 * 60 * 1000 - 1 }),
    );

    expect(resolveSession({ ...rates, nowMs: 60 * 60 * 1000 }).id).not.toBe(first.id);
  });

  it.each([
    { expected: "session", onErrorSampleRate: 1, random: 0.4, sessionSampleRate: 0.5 },
    { expected: "error", onErrorSampleRate: 0.5, random: 0.4, sessionSampleRate: 0.1 },
    { expected: "off", onErrorSampleRate: 0.1, random: 0.4, sessionSampleRate: 0.1 },
  ])(
    "should record in $expected mode when the roll is $random against rates $sessionSampleRate and $onErrorSampleRate",
    ({ expected, onErrorSampleRate, random, sessionSampleRate }) => {
      vi.spyOn(Math, "random").mockReturnValue(random);

      expect(resolveSession({ nowMs: 1000, onErrorSampleRate, sessionSampleRate }).mode).toBe(
        expected,
      );
    },
  );

  it("should start a session when the browser blocks storage", () => {
    const storage = Object.getOwnPropertyDescriptor(globalThis, "sessionStorage");
    onTestFinished(() => {
      Object.defineProperty(globalThis, "sessionStorage", { ...storage });
    });
    Object.defineProperty(globalThis, "sessionStorage", {
      configurable: true,
      get: () => {
        throw new DOMException("The operation is insecure.", "SecurityError");
      },
    });

    expect(resolveSession({ ...rates, nowMs: 1000 })).toMatchObject({
      mode: "session",
      seenAtMs: 1000,
    });
  });
});
