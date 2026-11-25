import { OversizedOtlpBodyError } from "./oversized-otlp-body";
import type { OtlpBudget } from "./types";

interface ChargeJsonDocumentParams {
  budget: OtlpBudget;
  document: unknown;
}

interface VisitParams {
  depth: number;
  key: string;
  value: unknown;
}

const MAX_JSON_DEPTH = 64;

const RECORD_KEYS = new Set([
  "resourceLogs",
  "scopeLogs",
  "logRecords",
  "resourceSpans",
  "scopeSpans",
  "spans",
  "events",
]);

const ATTRIBUTE_KEYS = new Set(["attributes", "values"]);

const isNode = (value: unknown): value is Record<string, unknown> | unknown[] => {
  return typeof value === "object" && value !== null;
};

export const chargeJsonDocument = ({ budget, document }: ChargeJsonDocumentParams) => {
  const pending: [Record<string, unknown> | unknown[], number][] = [];

  const visit = ({ depth, key, value }: VisitParams) => {
    if (!isNode(value)) {
      return;
    }

    if (depth > MAX_JSON_DEPTH) {
      throw new OversizedOtlpBodyError({ kind: "nesting levels", limit: MAX_JSON_DEPTH });
    }

    if (!Array.isArray(value)) {
      pending.push([value, depth]);
    } else if (RECORD_KEYS.has(key)) {
      budget.take("records", value.length);
      pending.push([value, depth]);
    } else if (ATTRIBUTE_KEYS.has(key)) {
      budget.take("attributes", value.length);
      pending.push([value, depth]);
    }
  };

  visit({ key: "", value: document, depth: 0 });

  for (let current = pending.pop(); current; current = pending.pop()) {
    const [node, depth] = current;

    if (Array.isArray(node)) {
      node.forEach((item) => visit({ key: "", value: item, depth: depth + 1 }));
    } else {
      for (const key in node) {
        visit({ key, value: node[key], depth: depth + 1 });
      }
    }
  }
};
