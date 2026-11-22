import type { JvmName } from "../jvm/types";
import { JAVA_LOADER_PATTERN } from "./constants";

export const readJavaName = (name: string): JvmName => {
  const path = name.replace(JAVA_LOADER_PATTERN, "");
  const dot = path.lastIndexOf(".");

  return dot === -1
    ? { owner: null, method: path }
    : { owner: path.slice(0, dot), method: path.slice(dot + 1) };
};
