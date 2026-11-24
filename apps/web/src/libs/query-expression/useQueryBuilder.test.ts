import { describe, expect, it, vi } from "bun:test";

import { renderHook } from "@testing-library/react";

import { createEnumField, createTextField, type QueryFieldValues } from "./fields";
import { useQueryBuilder } from "./useQueryBuilder";

const fields = [
  createEnumField({
    name: "status",
    label: "Status",
    options: ["unresolved", "resolved"],
    labels: { unresolved: "Unresolved", resolved: "Resolved" },
    defaultValues: ["unresolved"],
  }),
  createTextField({ name: "message", label: "Message", placeholder: "" }),
];

const renderBuilder = (search: Record<string, unknown>) => {
  const onChange = vi.fn<(patch: QueryFieldValues, options?: { replace?: boolean }) => void>();
  const { result } = renderHook(() =>
    useQueryBuilder({ fields, search, extraKeys: ["range"], onChange }),
  );
  return { onChange, result };
};

describe("useQueryBuilder", () => {
  it("should read the filters with the field defaults", () => {
    expect(renderBuilder({ message: "boom" }).result.current.filters).toEqual({
      status: ["unresolved"],
      message: "boom",
    });
  });

  it.each([
    { name: "a field is set", search: { message: "boom" }, expected: true },
    { name: "only an extra key is set", search: { range: "1h" }, expected: true },
    { name: "nothing is set", search: { other: "x" }, expected: false },
  ])("should report dirty as $expected when $name", ({ search, expected }) => {
    expect(renderBuilder(search).result.current.dirty).toBe(expected);
  });

  it("should replace only the given filters and drop default or empty values", () => {
    const { onChange, result } = renderBuilder({});
    result.current.setFilters({ status: ["unresolved"], message: "" });
    result.current.setFilters({ status: ["resolved"] });
    expect(onChange.mock.calls).toEqual([
      [{ status: undefined, message: undefined }, { replace: true }],
      [{ status: ["resolved"] }, { replace: true }],
    ]);
  });

  it("should clear every field and extra key on reset", () => {
    const { onChange, result } = renderBuilder({ message: "boom", range: "1h" });
    result.current.reset();
    expect(onChange.mock.calls).toEqual([
      [{ status: undefined, message: undefined, range: undefined }],
    ]);
  });
});
