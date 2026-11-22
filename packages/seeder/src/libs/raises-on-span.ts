import type { ErrorDefinition } from "./types";

export const raisesOnSpan = (definition: ErrorDefinition) =>
  definition.platform === "server" && definition.handled === false && definition.level === "error";
