import type { BreadcrumbLevel } from "../../../core";

export const SELECTOR_DEPTH = 3;

export const MAX_CONSOLE_MESSAGE_LENGTH = 1000;

export const MAX_DESCRIBE_DEPTH = 3;

export const CONSOLE_LEVELS: Record<"error" | "log" | "warn", BreadcrumbLevel> = {
  error: "error",
  log: "info",
  warn: "warn",
};
