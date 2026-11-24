import type { OtlpBudget } from "./types";

interface ChargeJsonDocumentParams {
  budget: OtlpBudget;
  document: unknown;
}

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
  const pending: (Record<string, unknown> | unknown[])[] = [];

  const visit = (key: string, value: unknown) => {
    if (!isNode(value)) {
      return;
    }

    if (!Array.isArray(value)) {
      pending.push(value);
    } else if (RECORD_KEYS.has(key)) {
      budget.take("records", value.length);
      pending.push(value);
    } else if (ATTRIBUTE_KEYS.has(key)) {
      budget.take("attributes", value.length);
      pending.push(value);
    }
  };

  visit("", document);

  for (let node = pending.pop(); node; node = pending.pop()) {
    if (Array.isArray(node)) {
      node.forEach((item) => visit("", item));
    } else {
      for (const key in node) {
        visit(key, node[key]);
      }
    }
  }
};
