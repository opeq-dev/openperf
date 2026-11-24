import { beforeEach, describe, expect, it } from "bun:test";

import { registerDom } from "../testing";
import { SESSION_STORAGE_KEY } from "./constants";
import { resolveSession } from "./resolve-session";
import { touchSession } from "./touch-session";

registerDom();

const rates = { onErrorSampleRate: 0, sessionSampleRate: 0 };

describe("touchSession", () => {
  beforeEach(() => {
    sessionStorage.clear();
  });

  it("should keep the session alive for the next page when the visitor leaves a page late", () => {
    const first = resolveSession({ ...rates, nowMs: 0 });
    touchSession(50 * 60 * 1000);

    expect(resolveSession({ ...rates, nowMs: 55 * 60 * 1000 }).id).toBe(first.id);
  });

  it("should store nothing when the tab has no session", () => {
    touchSession(1000);

    expect(sessionStorage.getItem(SESSION_STORAGE_KEY)).toBeNull();
  });
});
