import {
  GO_ARGUMENTS_PATTERN,
  GO_CREATED_BY_PATTERN,
  GO_GOROUTINE_PATTERN,
  GO_RECORDER_PACKAGE_PATTERN,
  GO_STANDARD_PACKAGES,
} from "./constants";
import type { GoFunction } from "./types";

export const readGoFunction = (text: string): GoFunction => {
  if (text === "" || text.startsWith("\t") || GO_GOROUTINE_PATTERN.test(text)) {
    return { callee: null, isRecorder: false, isStandard: false };
  }

  const path = (GO_CREATED_BY_PATTERN.exec(text)?.[1] ?? text).replace(GO_ARGUMENTS_PATTERN, "");
  const dot = path.indexOf(".", path.lastIndexOf("/") + 1);

  if (dot === -1) {
    return { callee: path, isRecorder: true, isStandard: true };
  }

  const packagePath = path.slice(0, dot).replaceAll("%2e", ".");

  return {
    callee: `${packagePath}.${path.slice(dot + 1)}`,
    isRecorder: GO_RECORDER_PACKAGE_PATTERN.test(packagePath),
    isStandard: GO_STANDARD_PACKAGES.has(packagePath.replace(/\/.*$/su, "")),
  };
};
