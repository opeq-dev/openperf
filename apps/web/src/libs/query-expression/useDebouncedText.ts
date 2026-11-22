import { useEffect, useState } from "react";
import { useDebounceCallback, useEventCallback } from "usehooks-ts";

import { syncDraft } from "./text";

interface UseDebouncedTextParams {
  delayMs?: number;
  normalize?: (text: string) => string;
  onCommit: (next: string) => void;
  validate?: (text: string) => boolean;
  value: string;
}

export const useDebouncedText = ({
  value,
  onCommit,
  normalize = (text) => text,
  validate = () => true,
  delayMs = 250,
}: UseDebouncedTextParams) => {
  const [state, setState] = useState({ draft: value, committed: value, synced: value });
  const current = syncDraft(state, value);

  if (current !== state) {
    setState(current);
  }

  const commit = useEventCallback((next: string) => {
    setState((prev) => ({ ...prev, committed: normalize(next) }));
    onCommit(next);
  });

  const commitLater = useDebounceCallback(commit, delayMs);
  const dirty = validate(current.draft) && normalize(current.draft) !== current.committed;

  useEffect(() => {
    if (!dirty) {
      commitLater.cancel();
      return undefined;
    }

    commitLater(current.draft);
    return () => commitLater.cancel();
  }, [commitLater, dirty, current.draft]);

  return {
    draft: current.draft,
    setDraft: (next: string) => setState((prev) => ({ ...prev, draft: next })),
    flush: () => commitLater.flush(),
    reset: (next: string) => setState((prev) => ({ ...prev, draft: next, committed: next })),
  };
};
