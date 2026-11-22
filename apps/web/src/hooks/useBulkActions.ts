import { Dialog } from "@openperf/deft";
import { mapify } from "radashi";
import { useState } from "react";

import type { BulkAction, BulkActionsState, BulkConfirmPayload } from "./types";

interface UseBulkActionsParams<TItem, TAction extends BulkAction> {
  actions: ((items: TItem[]) => readonly TAction[]) | readonly TAction[];
  getId: (item: TItem) => string;
  items: readonly TItem[];
  onRun: (run: { action: TAction; done: () => void; items: TItem[] }) => void;
  pending?: boolean | undefined;
  scopeKey?: string | undefined;
}

export const useBulkActions = <TItem, TAction extends BulkAction>({
  items,
  getId,
  scopeKey = "",
  actions,
  pending = false,
  onRun,
}: UseBulkActionsParams<TItem, TAction>): BulkActionsState<TItem, TAction> => {
  const [state, setState] = useState(() => ({ key: scopeKey, items: new Map<string, TItem>() }));
  const [confirmHandle] = useState(() => Dialog.createHandle<BulkConfirmPayload<TAction>>());

  const loaded = mapify(items, (item) => getId(item));
  const stored = state.key === scopeKey ? state.items : new Map<string, TItem>();
  const selectedItems = [...stored].map(([id, item]) => loaded.get(id) ?? item);

  const select = (ids: Iterable<string>) =>
    setState({
      key: scopeKey,
      items: new Map(
        [...ids].flatMap((id) => {
          const item = loaded.get(id) ?? stored.get(id);
          return item === undefined ? [] : [[id, item] as const];
        }),
      ),
    });

  const available = typeof actions === "function" ? actions(selectedItems) : actions;

  const reset = () => {
    if (confirmHandle.isOpen) {
      confirmHandle.close();
    }

    select([]);
  };

  const run = (action: TAction, targets: TItem[]) => {
    if (targets.length === 0) {
      return;
    }

    onRun({ action, items: targets, done: reset });
  };

  const trigger = (action: TAction, targets: TItem[]) => {
    if (action.confirm) {
      confirmHandle.openWithPayload({ ...action.confirm, onConfirm: () => run(action, targets) });
      return;
    }

    run(action, targets);
  };

  return {
    selection: { selected: new Set(stored.keys()), onChange: select },
    count: selectedItems.length,
    pending,
    actions: available,
    action: available.at(0),
    menu: available.slice(1),
    run,
    runSelected: (action) => run(action, selectedItems),
    selectAll:
      items.length > 0 && [...loaded.keys()].some((id) => !stored.has(id))
        ? () => select([...stored.keys(), ...loaded.keys()])
        : undefined,
    clear: () => select([]),
    confirmHandle,
    reset,
    trigger,
  };
};
