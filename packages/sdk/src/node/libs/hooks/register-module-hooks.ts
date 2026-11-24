import { builtinModules } from "node:module";

import { register } from "import-in-the-middle/register-hooks.mjs";

export const registerModuleHooks = (modules: string[]): void => {
  register({
    include: modules.map((name) => {
      return builtinModules.includes(name)
        ? name
        : new RegExp(`/node_modules/${RegExp.escape(name)}/`, "u");
    }),
  });
};
