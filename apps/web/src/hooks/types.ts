import type {
  ButtonProps,
  DialogConfirmContent,
  DialogConfirmPayload,
  DialogHandle,
} from "@openperf/deft";
import type { TablerIcon } from "@tabler/icons-react";

export interface BulkAction<
  TId extends string = string,
  TConfirm extends DialogConfirmContent = DialogConfirmContent,
> {
  confirm?: TConfirm | undefined;
  icon?: TablerIcon | undefined;
  id: TId;
  label: string;
  variant?: ButtonProps["variant"];
}

export interface BulkActionsState<TItem, TAction extends BulkAction = BulkAction> {
  action: TAction | undefined;
  actions: readonly TAction[];
  clear: () => void;
  confirmHandle: DialogHandle<BulkConfirmPayload<TAction>>;
  count: number;
  menu: readonly TAction[];
  pending: boolean;
  reset: () => void;
  run: (action: TAction, items: TItem[]) => void;
  runSelected: (action: TAction) => void;
  selectAll: (() => void) | undefined;
  selection: BulkSelection;
  trigger: (action: TAction, items: TItem[]) => void;
}

export type BulkConfirmPayload<TAction extends BulkAction> = DialogConfirmPayload &
  NonNullable<TAction["confirm"]>;

export interface ImagePickerErrors {
  size: string;
  type: string;
}

export interface UnsavedChangesState {
  dirty: boolean;
  shake: () => void;
  shakes: number;
}

interface BulkSelection {
  onChange: (next: Set<string>) => void;
  selected: ReadonlySet<string>;
}
