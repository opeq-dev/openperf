import { cancel } from "@clack/prompts";

export const unwrapAnswer = <Value>(value: symbol | Value): Value => {
  if (typeof value === "symbol") {
    cancel("Cancelled. Nothing was started.");
    process.exit(0);
  }

  return value;
};
