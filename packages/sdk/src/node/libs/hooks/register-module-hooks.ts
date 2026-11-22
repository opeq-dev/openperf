import { builtinModules, register } from "node:module";

import {
  register as registerSyncHooks,
  supportsSyncHooks,
} from "import-in-the-middle/register-hooks.mjs";

export const registerModuleHooks = (modules: string[]): void => {
  // TODO: use RegExp.escape once engines.node is 24 or later.
  const include = modules.map((name) => {
    return builtinModules.includes(name)
      ? name
      : new RegExp(`/node_modules/${name.replaceAll(/[$()*+.?[\\\]^{|}]/gu, "\\$&")}/`, "u");
  });

  if (supportsSyncHooks()) {
    registerSyncHooks({ include });
    return;
  }

  register("import-in-the-middle/hook.mjs", import.meta.url, { data: { include } });
};
