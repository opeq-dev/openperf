import { DAY_MS } from "./constants";
import type { SeedWindow } from "./resolve-window";
import type { ErrorDefinition } from "./types";

interface IsErrorActiveParams {
  atMs: number;
  definition: ErrorDefinition;
  silences?: ReadonlyMap<string, number> | undefined;
  window: SeedWindow;
}

export const isErrorActive = ({ atMs, definition, silences, window }: IsErrorActiveParams) =>
  atMs < (silences?.get(definition.key) ?? Infinity) &&
  (definition.profile !== "ended" ||
    atMs < window.to.getTime() - (definition.endedDaysAgo ?? 3) * DAY_MS);
