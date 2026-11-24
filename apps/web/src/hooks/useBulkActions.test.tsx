import { describe, expect, it, vi } from "bun:test";

import { act, renderHook } from "@testing-library/react";

import type { BulkAction } from "./types";
import { useBulkActions } from "./useBulkActions";

interface Row {
  id: string;
  title: string;
}

const resolve: BulkAction = { id: "resolve", label: "Resolve" };
const ignore: BulkAction = { id: "ignore", label: "Ignore" };
const archive: BulkAction = {
  id: "archive",
  label: "Archive",
  confirm: { title: "Archive?", confirmLabel: "Archive" },
};

const rows = (...ids: string[]) => ids.map((id) => ({ id, title: `title ${id}` }));

interface Props {
  items: Row[];
  scopeKey?: string;
}

const renderBulk = (initialProps: Props) => {
  const onRun = vi.fn<(run: { action: BulkAction; done: () => void; items: Row[] }) => void>();
  const rendered = renderHook(
    (props: Props) =>
      useBulkActions({
        items: props.items,
        scopeKey: props.scopeKey,
        getId: (row) => row.id,
        actions: [resolve, ignore],
        onRun,
      }),
    { initialProps },
  );

  return { onRun, ...rendered };
};

describe("useBulkActions", () => {
  it("should keep selected rows that scrolled out of the loaded page", () => {
    const { onRun, result, rerender } = renderBulk({ items: rows("a", "b") });
    act(() => result.current.selection.onChange(new Set(["a"])));
    rerender({ items: rows("c", "d") });
    act(() => result.current.runSelected(resolve));
    expect(result.current.count).toBe(1);
    expect(onRun.mock.lastCall?.[0].items).toEqual(rows("a"));
  });

  it("should run the action on the freshest copy of each selected row", () => {
    const { onRun, result, rerender } = renderBulk({ items: rows("a") });
    act(() => result.current.selection.onChange(new Set(["a"])));
    rerender({ items: [{ id: "a", title: "renamed" }] });
    act(() => result.current.runSelected(resolve));
    expect(onRun.mock.lastCall?.[0].items).toEqual([{ id: "a", title: "renamed" }]);
  });

  it("should drop the selection when the scope changes", () => {
    const { result, rerender } = renderBulk({ items: rows("a"), scopeKey: "project-1" });
    act(() => result.current.selection.onChange(new Set(["a"])));
    rerender({ items: rows("a"), scopeKey: "project-2" });
    expect(result.current.count).toBe(0);
  });

  it("should offer select all only while some loaded rows are unselected", () => {
    const { result } = renderBulk({ items: rows("a", "b") });
    act(() => result.current.selectAll?.());
    expect(result.current.count).toBe(2);
    expect(result.current.selectAll).toBeUndefined();
  });

  it("should clear the selection once the run reports done", () => {
    const { onRun, result } = renderBulk({ items: rows("a", "b") });
    act(() => result.current.selection.onChange(new Set(["a", "b"])));
    act(() => result.current.runSelected(ignore));
    act(() => onRun.mock.lastCall?.[0].done());
    expect(result.current.count).toBe(0);
  });

  it("should clear the selection on request", () => {
    const { result } = renderBulk({ items: rows("a", "b") });
    act(() => result.current.selection.onChange(new Set(["a", "b"])));
    act(() => result.current.clear());
    expect(result.current.count).toBe(0);
  });

  it("should not run an action without targets", () => {
    const { onRun, result } = renderBulk({ items: rows("a") });
    act(() => result.current.runSelected(resolve));
    expect(onRun).not.toHaveBeenCalled();
  });

  it("should run an action without a confirmation right away", () => {
    const { onRun, result } = renderBulk({ items: rows("a") });
    act(() => result.current.trigger(resolve, rows("a")));
    expect(onRun.mock.lastCall?.[0]).toMatchObject({ action: resolve, items: rows("a") });
  });

  it("should run a confirmed action only after the confirmation", () => {
    const { onRun, result } = renderBulk({ items: rows("a") });
    const open = vi.spyOn(result.current.confirmHandle, "openWithPayload").mockReturnValue();
    act(() => result.current.trigger(archive, rows("a")));
    expect(onRun).not.toHaveBeenCalled();
    act(() => open.mock.lastCall?.[0].onConfirm());
    expect(onRun.mock.lastCall?.[0]).toMatchObject({ action: archive, items: rows("a") });
  });

  it("should close the confirmation once the confirmed run reports done", () => {
    const { onRun, result } = renderBulk({ items: rows("a") });
    const { confirmHandle } = result.current;
    const open = vi.spyOn(confirmHandle, "openWithPayload").mockReturnValue();
    Object.defineProperty(confirmHandle, "isOpen", { value: true });
    const close = vi.spyOn(confirmHandle, "close").mockReturnValue();
    act(() => result.current.trigger(archive, rows("a")));
    act(() => open.mock.lastCall?.[0].onConfirm());
    act(() => onRun.mock.lastCall?.[0].done());
    expect(close).toHaveBeenCalledTimes(1);
  });
});
