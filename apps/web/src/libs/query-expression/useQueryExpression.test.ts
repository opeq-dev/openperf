import { afterEach, beforeEach, describe, expect, it, vi } from "bun:test";

import { act, renderHook } from "@testing-library/react";

import {
  createEnumField,
  createTextField,
  type QueryFieldSchema,
  type QueryFieldSources,
  type QueryFieldValues,
} from "./fields";
import { useQueryExpression } from "./useQueryExpression";

const fields: readonly QueryFieldSchema[] = [
  { kind: "multi", name: "projectIds", label: "Project", select: true },
  createTextField({ name: "message", label: "Message", placeholder: "Search" }),
  createEnumField({
    name: "level",
    label: "Level",
    options: ["error", "warning"],
    labels: { error: "Error", warning: "Warning" },
  }),
  { kind: "multi", name: "release", label: "Release", custom: true },
];

interface RenderExpressionParams {
  dirty?: boolean;
  filters?: QueryFieldValues;
  sources?: QueryFieldSources;
}

const renderExpression = ({
  dirty = false,
  filters = {},
  sources,
}: RenderExpressionParams = {}) => {
  const builder = {
    fields,
    filters,
    dirty,
    sources,
    setFilters: vi.fn<(values: QueryFieldValues) => void>(),
    reset: vi.fn<() => void>(),
  };
  const { result } = renderHook(() => useQueryExpression(builder));
  return { builder, result };
};

const pause = () =>
  act(() => {
    vi.advanceTimersByTime(300);
  });

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe("useQueryExpression", () => {
  it("should leave select fields out and search with the text field", () => {
    const { result } = renderExpression();
    expect(result.current.fields.map((field) => field.name)).toEqual([
      "message",
      "level",
      "release",
    ]);
    expect(result.current.search?.name).toBe("message");
  });

  it("should take field options and loading from the sources", () => {
    const { result } = renderExpression({
      sources: { release: { options: [{ value: "1.0.0", label: "1.0.0" }], loading: true } },
    });
    expect(result.current.fields.find((field) => field.name === "release")).toMatchObject({
      options: [{ value: "1.0.0", label: "1.0.0" }],
      loading: true,
    });
  });

  it("should show the current filters as an expression", () => {
    const { result } = renderExpression({
      filters: { message: "boom", level: ["warning", "error"] },
    });
    expect(result.current.draft).toBe("message:boom level:error,warning");
  });

  it("should apply a typed expression once typing pauses", () => {
    const { builder, result } = renderExpression();
    act(() => result.current.setDraft("level:warning release:2.0.0"));
    pause();
    expect(builder.setFilters.mock.calls).toEqual([
      [{ message: "", level: ["warning"], release: ["2.0.0"] }],
    ]);
  });

  it("should not apply an expression with errors", () => {
    const { builder, result } = renderExpression();
    act(() => result.current.setDraft("level:nope"));
    pause();
    expect(builder.setFilters).not.toHaveBeenCalled();
  });

  it.each([
    {
      name: "the draft differs from the defaults",
      builderDirty: false,
      draft: "level:error",
      expected: true,
    },
    { name: "only the builder has changes", builderDirty: true, draft: "", expected: true },
    { name: "nothing changed", builderDirty: false, draft: "", expected: false },
  ])("should report dirty as $expected when $name", ({ builderDirty, draft, expected }) => {
    const { result } = renderExpression({ dirty: builderDirty });
    act(() => result.current.setDraft(draft));
    expect(result.current.dirty).toBe(expected);
  });

  it("should clear the draft and reset the builder", () => {
    const { builder, result } = renderExpression({ filters: { message: "boom" } });
    act(() => result.current.clear());
    pause();
    expect(result.current.draft).toBe("");
    expect(builder.reset).toHaveBeenCalledTimes(1);
    expect(builder.setFilters).not.toHaveBeenCalled();
  });
});
