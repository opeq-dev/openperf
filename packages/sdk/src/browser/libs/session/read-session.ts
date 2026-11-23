import { SESSION_STORAGE_KEY } from "./constants";
import type { Session } from "./types";

const isSession = (value: unknown): value is Session => {
  return (
    typeof value === "object" &&
    value !== null &&
    "id" in value &&
    typeof value.id === "string" &&
    "mode" in value &&
    ["error", "off", "session"].includes(String(value.mode)) &&
    "seenAtMs" in value &&
    typeof value.seenAtMs === "number" &&
    "segment" in value &&
    typeof value.segment === "number" &&
    "startedAtMs" in value &&
    typeof value.startedAtMs === "number"
  );
};

export const readSession = (): null | Session => {
  try {
    const stored: unknown = JSON.parse(sessionStorage.getItem(SESSION_STORAGE_KEY) ?? "null");
    return isSession(stored) ? stored : null;
  } catch {
    return null;
  }
};
