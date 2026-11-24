import { describe, expect, it } from "bun:test";

import { act, renderHook } from "@testing-library/react";

import type { AlertRuleFormValues } from "../types";
import { useAlertRuleForm } from "./useAlertRuleForm";

const saved: AlertRuleFormValues = {
  comparison: "above",
  cooldownMinutes: 60,
  environments: ["production", "staging"],
  integrationIds: [],
  kind: "error_count",
  name: "Error burst",
  notifyRecovery: true,
  projectId: "p1",
  threshold: "100",
  windowMinutes: 5,
};

const renderForm = () =>
  renderHook((initial: AlertRuleFormValues) => useAlertRuleForm(initial), {
    initialProps: saved,
  });

describe("useAlertRuleForm", () => {
  it("should mark the form dirty after an edit until it is reset", () => {
    const { result } = renderForm();

    act(() => result.current.setValue("threshold", "250"));
    expect(result.current.dirty).toBe(true);
    act(() => result.current.reset());

    expect(result.current).toMatchObject({ dirty: false, values: saved });
  });

  it("should stay clean when only the order of environments changes", () => {
    const { result } = renderForm();

    act(() => result.current.setValue("environments", ["staging", "production"]));

    expect(result.current.dirty).toBe(false);
  });

  it("should take the new saved rule while the form is unchanged", () => {
    const { rerender, result } = renderForm();

    rerender({ ...saved, name: "Renamed elsewhere" });

    expect(result.current).toMatchObject({
      dirty: false,
      values: { ...saved, name: "Renamed elsewhere" },
    });
  });

  it("should keep unsaved edits when the saved rule changes", () => {
    const { rerender, result } = renderForm();

    act(() => result.current.setValue("threshold", "250"));
    rerender({ ...saved, name: "Renamed elsewhere" });

    expect(result.current).toMatchObject({ dirty: true, values: { ...saved, threshold: "250" } });
  });

  it("should settle once the saved rule matches the edits", () => {
    const { rerender, result } = renderForm();

    act(() => result.current.setValue("threshold", "250"));
    rerender({ ...saved, threshold: "250" });

    expect(result.current).toMatchObject({ dirty: false, values: { ...saved, threshold: "250" } });
  });
});
