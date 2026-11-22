import { openAsBlob } from "node:fs";
import { readdir, stat } from "node:fs/promises";
import { join, relative, sep } from "node:path";

import type { SourceMapFile } from "./types";

export const findSourceMaps = async (directory: string): Promise<SourceMapFile[]> => {
  const entries = await readdir(directory, { recursive: true, withFileTypes: true });
  const files = await Promise.all(
    entries
      .filter((entry) => entry.name.endsWith(".map"))
      .map((entry) => relative(directory, join(entry.parentPath, entry.name)).split(sep))
      .filter((segments) => !segments.includes("node_modules"))
      .map((segments) => segments.join("/"))
      .toSorted()
      .map(async (path) => {
        const file = join(directory, path);
        return (await stat(file)).isFile() ? { blob: await openAsBlob(file), path } : null;
      }),
  );

  return files.filter((file) => file !== null);
};
