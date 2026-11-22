import { definePlugin } from "vite-plus/lint/plugins";

import { featureLayerImports } from "./feature-layer-imports.ts";
import { maxParams } from "./max-params.ts";
import { mutationHookName } from "./mutation-hook-name.ts";
import { noExportStar } from "./no-export-star.ts";
import { noMultipleFunctionExports } from "./no-multiple-function-exports.ts";
import { noWallClock } from "./no-wall-clock.ts";
import { privateMethodsFirst } from "./private-methods-first.ts";
import { serverModuleImports } from "./server-module-imports.ts";
import { splitTailwindClasses } from "./split-tailwind-classes.ts";

export default definePlugin({
  meta: { name: "local" },
  rules: {
    "feature-layer-imports": featureLayerImports,
    "max-params": maxParams,
    "mutation-hook-name": mutationHookName,
    "no-export-star": noExportStar,
    "no-multiple-function-exports": noMultipleFunctionExports,
    "no-wall-clock": noWallClock,
    "private-methods-first": privateMethodsFirst,
    "server-module-imports": serverModuleImports,
    "split-tailwind-classes": splitTailwindClasses,
  },
});
