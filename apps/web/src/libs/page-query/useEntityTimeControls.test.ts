import { describe, expect, it, vi } from "bun:test";

import { renderHook } from "@testing-library/react";

import type { EntityTimeSearch } from "./types";
import { useEntityTimeControls } from "./useEntityTimeControls";

const renderControls = (search: EntityTimeSearch) => {
  const onChange = vi.fn<(window: string) => void>();
  const { result } = renderHook(() => useEntityTimeControls({ search, onChange }));
  return { onChange, result };
};

describe("useEntityTimeControls", () => {
  it.each([
    {
      name: "take a range from the window param",
      search: { window: "24h", range: "7d" as const },
      expected: { range: "24h", custom: false },
    },
    {
      name: "take a custom window from the window param",
      search: { window: "2026-11-01T00:00:00.000Z..2026-11-02T00:00:00.000Z" },
      expected: { from: "2026-11-01T00:00:00.000Z", to: "2026-11-02T00:00:00.000Z", custom: true },
    },
    {
      name: "fall back to the page window when the window param is invalid",
      search: {
        window: "2026-11-02T00:00:00.000Z..2026-11-01T00:00:00.000Z",
        range: "1h" as const,
      },
      expected: { range: "1h", custom: false },
    },
    {
      name: "default to the last seven days",
      search: {},
      expected: { range: "7d", custom: false },
    },
  ])("should $name", ({ search, expected }) => {
    expect(renderControls(search).result.current).toMatchObject(expected);
  });

  it("should report a picked range as the window param", () => {
    const { onChange, result } = renderControls({});
    result.current.onRangeChange("30d");
    expect(onChange).toHaveBeenCalledWith("30d");
  });

  it("should report a custom window as a from..to window param", () => {
    const { onChange, result } = renderControls({});
    result.current.onCustomChange({
      from: "2026-11-01T00:00:00.000Z",
      to: "2026-11-02T00:00:00.000Z",
    });
    expect(onChange).toHaveBeenCalledWith("2026-11-01T00:00:00.000Z..2026-11-02T00:00:00.000Z");
  });
});
