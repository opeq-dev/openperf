import { realpathSync } from "node:fs";
import { delimiter, join } from "node:path";

import { getProcessEnv } from "../../../server";

export const findNode = (): string => {
  const bun = realpathSync(process.execPath);
  const node = (getProcessEnv().PATH ?? "")
    .split(delimiter)
    .map((directory) => join(directory, "node"))
    .find((path) => {
      try {
        return realpathSync(path) !== bun;
      } catch {
        return false;
      }
    });

  if (!node) {
    throw new Error("Node.js is not on PATH");
  }

  return node;
};
