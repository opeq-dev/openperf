import type { QueryField } from "../fields";
import { KEY_PATTERN, QUOTED_PATTERN, TERM_PATTERN } from "./constants";
import type { ExpressionPart, ExpressionRange, ExpressionValue } from "./types";
import { unquoteToken } from "./unquoteToken";

interface FindSeparatorsParams extends ExpressionRange {
  separator: "," | ":";
  text: string;
}

interface ParseExpressionParams {
  fields: readonly QueryField[];
  text: string;
}

interface ParseTermParams extends ExpressionRange, ParseExpressionParams {
  seen: Set<string>;
}

interface ResolveExpressionValueParams extends ExpressionRange {
  field: QueryField;
  text: string;
}

const findSeparators = ({ text, start, end, separator }: FindSeparatorsParams) =>
  [...text.slice(start, end).matchAll(new RegExp(`${QUOTED_PATTERN}|${separator}`, "gu"))]
    .filter((match) => match[0] === separator)
    .map((match) => start + match.index);

const resolveExpressionValue = ({
  field,
  text,
  start,
  end,
}: ResolveExpressionValueParams): ExpressionValue => {
  const value = unquoteToken(text.slice(start, end));

  const option =
    field.kind === "multi"
      ? field.options.find((item) => item.value.toLowerCase() === value.toLowerCase())
      : undefined;

  const getStatus = (): ExpressionValue["status"] => {
    if (value === "") {
      return "empty";
    }

    if (option || field.kind === "text" || field.custom) {
      return "valid";
    }

    return field.loading ? "pending" : "invalid";
  };

  return { start, end, value, option, status: getStatus() };
};

const parseTerm = ({ text, fields, start, end, seen }: ParseTermParams): ExpressionPart => {
  const [colon] = findSeparators({ text, start, end, separator: ":" });
  const key = colon === undefined ? "" : text.slice(start, colon).toLowerCase();

  if (colon === undefined || !KEY_PATTERN.test(key)) {
    return { kind: "text", start, end, value: unquoteToken(text.slice(start, end)) };
  }

  const field = fields.find((item) => item.name.toLowerCase() === key);

  if (!field) {
    return { kind: "unknown", start, end, keyEnd: colon };
  }

  const duplicate = seen.has(field.name);
  seen.add(field.name);

  const separators = [
    colon,
    ...(field.kind === "text"
      ? []
      : findSeparators({ text, start: colon + 1, end, separator: "," })),
  ];

  return {
    kind: "filter",
    start,
    end,
    keyEnd: colon,
    duplicate,
    field,
    values: separators.map((separator, index) =>
      resolveExpressionValue({
        field,
        text,
        start: separator + 1,
        end: separators[index + 1] ?? end,
      }),
    ),
  };
};

export const parseExpression = ({ text, fields }: ParseExpressionParams): ExpressionPart[] => {
  const terms = [...text.matchAll(TERM_PATTERN)].map((match) => ({
    start: match.index,
    end: match.index + match[0].length,
  }));

  const seen = new Set<string>();

  const gaps = [...terms, { start: text.length, end: text.length }]
    .map((term, index) => ({ start: terms[index - 1]?.end ?? 0, end: term.start }))
    .filter((gap) => gap.end > gap.start);

  return [
    ...gaps.map((gap): ExpressionPart => ({ kind: "space", start: gap.start, end: gap.end })),
    ...terms.map((term) => parseTerm({ text, fields, start: term.start, end: term.end, seen })),
  ].toSorted((left, right) => left.start - right.start);
};
