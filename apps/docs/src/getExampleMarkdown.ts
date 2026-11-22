import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const examplesRoot = fileURLToPath(new URL("../examples", import.meta.url));

export const getExampleMarkdown = (path: string) => {
  if (!/^[A-Za-z0-9][A-Za-z0-9/-]*$/u.test(path)) {
    return null;
  }

  const sourcePath = join(examplesRoot, `${path}.tsx`);

  if (!existsSync(sourcePath)) {
    return null;
  }

  const source = readFileSync(sourcePath, "utf8").trimEnd();
  const longestFence = Math.max(0, ...(source.match(/`+/gu) ?? []).map((run) => run.length));
  const fence = "`".repeat(Math.max(3, longestFence + 1));

  return `${fence}tsx\n${source}\n${fence}`;
};
