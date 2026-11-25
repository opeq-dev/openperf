import { open, rename } from "node:fs/promises";
import { join } from "node:path";

import { CURSOR_FILE } from "./constants";
import type { Cursor } from "./types";

export const writeCursor = async (directory: string, cursor: Cursor) => {
  const path = join(directory, CURSOR_FILE);
  const handle = await open(`${path}.tmp`, "w");

  try {
    await handle.writeFile(JSON.stringify(cursor));
    await handle.datasync();
  } finally {
    await handle.close();
  }

  await rename(`${path}.tmp`, path);

  const dir = await open(directory, "r");

  try {
    await dir.sync();
  } finally {
    await dir.close();
  }
};
