import type { QueryField, QueryFieldOption } from "../fields";

export interface ExpressionFilterPart extends ExpressionRange {
  duplicate: boolean;
  field: QueryField;
  keyEnd: number;
  kind: "filter";
  values: readonly ExpressionValue[];
}

export type ExpressionPart =
  | ExpressionFilterPart
  | ExpressionSpacePart
  | ExpressionTextPart
  | ExpressionUnknownPart;

export interface ExpressionRange {
  end: number;
  start: number;
}

export interface ExpressionValue extends ExpressionRange {
  option: QueryFieldOption | undefined;
  status: "empty" | "invalid" | "pending" | "valid";
  value: string;
}

interface ExpressionSpacePart extends ExpressionRange {
  kind: "space";
}

interface ExpressionTextPart extends ExpressionRange {
  kind: "text";
  value: string;
}

interface ExpressionUnknownPart extends ExpressionRange {
  keyEnd: number;
  kind: "unknown";
}
