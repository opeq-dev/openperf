import { join } from "node:path";

import type { Install } from "../../types";
import { caddyFiles, stackFiles } from "../templates";

export const writeStackFiles = async (install: Install) => {
  const replaced = await Promise.all(
    [
      ...Object.entries(stackFiles),
      ...(install.proxy === "caddy" ? Object.entries(caddyFiles) : []),
    ].map(async ([path, content]) => {
      const target = join(install.directory, path);
      const previous = (await Bun.file(target).exists()) ? await Bun.file(target).text() : content;

      if (previous !== content) {
        await Bun.write(`${target}.bak`, previous);
      }

      await Bun.write(target, content);

      return previous === content ? [] : [path];
    }),
  );

  return replaced.flat();
};
