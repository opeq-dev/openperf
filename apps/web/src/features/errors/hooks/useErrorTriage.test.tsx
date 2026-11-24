import { afterEach, describe, expect, it, vi } from "bun:test";

import { act, waitFor } from "@testing-library/react";

import { mockFetch, renderHookWithProviders } from "@/testing";

import type { ErrorTriageTarget } from "../types";
import { useErrorTriage } from "./useErrorTriage";

const target = (id: string, status: ErrorTriageTarget["status"]): ErrorTriageTarget => ({
  id,
  status,
  type: "TypeError",
  message: "boom",
});

const rows = [target("g1", "unresolved"), target("g2", "regressed")];

afterEach(() => {
  vi.restoreAllMocks();
});

describe("useErrorTriage", () => {
  it("should start with no selection when called without parameters", () => {
    const { result } = renderHookWithProviders(() => useErrorTriage());

    expect(result.current.count).toBe(0);
    expect(result.current.action?.id).toBe("resolved");
  });

  it("should offer the actions of the open error instead of the selection", () => {
    const { result } = renderHookWithProviders(() =>
      useErrorTriage({ rows, target: target("g3", "resolved") }),
    );

    expect(result.current.action?.id).toBe("unresolved");
  });

  it("should change the status of the selected errors and clear the selection", async () => {
    const { readCalls } = mockFetch({ "PATCH /api/v1/errors/status": [] });
    const { result } = renderHookWithProviders(() => useErrorTriage({ rows }));

    act(() => result.current.selection.onChange(new Set(["g1", "g2"])));
    const resolve = result.current.action;
    act(() => resolve && result.current.runSelected(resolve));

    await waitFor(() => {
      expect(result.current.count).toBe(0);
    });
    expect((await readCalls()).map(({ body }) => body)).toEqual([
      { ids: ["g1", "g2"], status: "resolved" },
    ]);
  });
});
