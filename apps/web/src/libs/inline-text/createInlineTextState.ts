import type { InlineTextState } from "./types";

interface CommitParams {
  getError: (error: unknown) => string;
  onCommit: (next: string) => Promise<unknown>;
  validate?: (next: string) => Promise<string | undefined> | string | undefined;
}

interface CreateInlineTextStateParams {
  value: string;
}

export const createInlineTextState = ({ value }: CreateInlineTextStateParams) => {
  let state: InlineTextState = { draft: value, saved: value, status: "idle", error: "" };
  const listeners = new Set<() => void>();

  const update = (next: Partial<typeof state>) => {
    state = { ...state, ...next };
    listeners.forEach((listener) => listener());
  };

  return {
    getSnapshot: () => state,
    subscribe: (listener: () => void) => {
      listeners.add(listener);

      return () => {
        listeners.delete(listener);
      };
    },
    sync: (next: string) => {
      if (next !== state.saved) {
        update({ saved: next, ...(state.draft === state.saved ? { draft: next } : {}) });
      }
    },
    change: (draft: string) => {
      if (state.status !== "pending") {
        update({ draft, status: "idle", error: "" });
      }
    },
    reset: () => {
      if (state.status !== "pending") {
        update({ draft: state.saved, status: "idle", error: "" });
      }
    },
    commit: async (params: CommitParams) => {
      if (state.status === "pending") {
        return;
      }

      const next = state.draft.trim();

      if (next === state.saved) {
        update({ draft: state.saved, status: "idle", error: "" });
        return;
      }

      update({ status: "pending", error: "" });

      try {
        const error = await params.validate?.(next);

        if (error) {
          update({ status: "error", error });
          return;
        }

        await params.onCommit(next);
        update({ draft: next, saved: next, status: "idle" });
      } catch (error) {
        update({ status: "error", error: params.getError(error) });
      }
    },
  };
};
