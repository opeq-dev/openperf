import { describe, expect, it, vi } from "bun:test";

import { createInlineTextState } from "./createInlineTextState";

describe("createInlineTextState", () => {
  it("should save trimmed input and return to idle", async () => {
    const field = createInlineTextState({ value: "Before" });
    const onCommit = vi.fn<(next: string) => Promise<void>>().mockResolvedValue(undefined);
    field.change(" After ");
    await field.commit({ onCommit, getError: String });
    expect(onCommit).toHaveBeenCalledTimes(1);
    expect(onCommit).toHaveBeenCalledWith("After");
    expect(field.getSnapshot()).toEqual({
      draft: "After",
      saved: "After",
      status: "idle",
      error: "",
    });
  });

  it("should keep input and allow retry when saving fails", async () => {
    const field = createInlineTextState({ value: "Before" });
    const onCommit = vi
      .fn<(next: string) => Promise<void>>()
      .mockRejectedValueOnce(new Error("Offline"))
      .mockResolvedValue(undefined);
    field.change("After");
    await field.commit({ onCommit, getError: () => "Offline" });
    expect(field.getSnapshot()).toEqual({
      draft: "After",
      saved: "Before",
      status: "error",
      error: "Offline",
    });
    await field.commit({ onCommit, getError: String });
    expect(field.getSnapshot().status).toBe("idle");
    expect(onCommit).toHaveBeenCalledTimes(2);
  });

  it("should restore the latest saved value when edits are cancelled", () => {
    const field = createInlineTextState({ value: "Before" });
    field.change("Draft");
    field.sync("Updated elsewhere");
    expect(field.getSnapshot().draft).toBe("Draft");
    field.reset();
    expect(field.getSnapshot().draft).toBe("Updated elsewhere");
  });

  it("should update clean input when the server value changes", () => {
    const field = createInlineTextState({ value: "Before" });
    field.sync("After");
    expect(field.getSnapshot().draft).toBe("After");
  });

  it("should skip saving when input has not changed", async () => {
    const field = createInlineTextState({ value: "Before" });
    const onCommit = vi.fn<(next: string) => Promise<void>>();
    field.change(" Before ");
    await field.commit({ onCommit, getError: String });
    expect(onCommit).not.toHaveBeenCalled();
    expect(field.getSnapshot().draft).toBe("Before");
  });

  it("should prevent duplicate requests during validation and saving", async () => {
    const field = createInlineTextState({ value: "Before" });
    const validation = Promise.withResolvers<string | undefined>();
    const save = Promise.withResolvers<void>();
    const validate = vi.fn<(next: string) => Promise<string | undefined>>(() => validation.promise);
    const onCommit = vi.fn<(next: string) => Promise<void>>(() => save.promise);
    field.change("After");
    const pending = field.commit({ onCommit, validate, getError: String });
    await field.commit({ onCommit, validate, getError: String });
    expect(validate).toHaveBeenCalledTimes(1);
    validation.resolve(undefined);
    await Promise.resolve();
    await field.commit({ onCommit, validate, getError: String });
    expect(onCommit).toHaveBeenCalledTimes(1);
    save.resolve();
    await pending;
    expect(field.getSnapshot().status).toBe("idle");
  });

  it("should keep invalid input without sending it when validation fails", async () => {
    const field = createInlineTextState({ value: "Before" });
    const onCommit = vi.fn<(next: string) => Promise<void>>();
    field.change("Invalid");
    await field.commit({
      onCommit,
      validate: () => Promise.resolve("Already taken"),
      getError: String,
    });
    expect(onCommit).not.toHaveBeenCalled();
    expect(field.getSnapshot()).toMatchObject({
      draft: "Invalid",
      error: "Already taken",
      status: "error",
    });
  });

  it("should recover when asynchronous validation throws", async () => {
    const field = createInlineTextState({ value: "Before" });
    const onCommit = vi.fn<(next: string) => Promise<void>>();
    field.change("After");
    await field.commit({
      onCommit,
      validate: () => Promise.reject(new Error("Offline")),
      getError: () => "Offline",
    });
    expect(field.getSnapshot()).toMatchObject({
      draft: "After",
      status: "error",
      error: "Offline",
    });
    field.change("Next");
    expect(field.getSnapshot()).toMatchObject({ draft: "Next", status: "idle", error: "" });
  });

  it("should preserve a pending draft when refreshed data arrives", async () => {
    const field = createInlineTextState({ value: "Before" });
    const save = Promise.withResolvers<void>();
    field.change("After");
    const pending = field.commit({ onCommit: () => save.promise, getError: String });
    field.sync("Background update");
    expect(field.getSnapshot().draft).toBe("After");
    save.resolve();
    await pending;
    expect(field.getSnapshot()).toMatchObject({ draft: "After", saved: "After", status: "idle" });
  });
});
