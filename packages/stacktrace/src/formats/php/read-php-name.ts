import type { JvmName } from "../jvm/types";
import { PHP_REPEATED_NAMESPACE_PATTERN, PHP_UNNAMED_CLOSURE } from "./constants";

export const readPhpName = (name: string): JvmName => {
  const closure = name.indexOf("{");
  const dot = name.lastIndexOf(".", closure === -1 ? name.length : closure);

  if (dot === -1) {
    return { owner: null, method: name };
  }

  const method = name.slice(dot + 1);
  const owner = name.slice(0, dot);

  return {
    method,
    owner:
      method === PHP_UNNAMED_CLOSURE
        ? owner.replace(PHP_REPEATED_NAMESPACE_PATTERN, "$1.$2")
        : owner,
  };
};
