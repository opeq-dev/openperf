export interface DraftState {
  committed: string;
  draft: string;
  synced: string;
}

export const syncDraft = (state: DraftState, value: string): DraftState => {
  if (value === state.synced) {
    return state;
  }

  if (value === state.committed) {
    return { ...state, synced: value };
  }

  return { draft: value, committed: value, synced: value };
};
