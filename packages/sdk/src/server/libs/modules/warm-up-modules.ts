import { createRequire, syncBuiltinESMExports } from "node:module";
import { join } from "node:path";

import { diag } from "@opentelemetry/api";

export interface WarmUpModulesParams {
  names: readonly string[];
  root: string;
}

export const warmUpModules = ({ names, root }: WarmUpModulesParams): void => {
  const require = createRequire(join(root, "index.js"));

  names.forEach((name) => {
    try {
      require.resolve(name);
    } catch {
      return;
    }

    try {
      require(name);
    } catch (error) {
      diag.warn(`OpenPerf could not load ${name} to instrument it`, error);
    }
  });
  syncBuiltinESMExports();
};
