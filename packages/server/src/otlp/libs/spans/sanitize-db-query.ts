const SQL_LITERALS = [
  /'(?:[^']|'')*'/gu,
  /\b0x[0-9a-f]+\b/giu,
  /(?<![\w$:.?])\d+(?:\.\d+)?(?:e[+-]?\d+)?\b/giu,
  /\b(?:true|false)\b/giu,
];

const JSON_TOKEN =
  /(?<!\\)"(?:[^"\\]|\\[\s\S])*(?:"(\s*:)?)?|-?\b\d+(?:\.\d+)?\b|\btrue\b|\bfalse\b/gu;

const sanitizeSql = (text: string) =>
  SQL_LITERALS.reduce((query, pattern) => query.replace(pattern, "?"), text)
    .replaceAll(/\bIN\s*\(\s*\?(?:\s*,\s*\?)*\s*\)/giu, "IN (?)")
    .replaceAll(
      /\bVALUES\s*\(\s*\?(?:\s*,\s*\?)*\s*\)(?:\s*,\s*\(\s*\?(?:\s*,\s*\?)*\s*\))*/giu,
      "VALUES (?)",
    )
    .replaceAll(/\s+/gu, " ")
    .trim();

const JSON_COMMAND = /^\s*\{\s*"(?:[^"\\]|\\.)*"\s*:\s*"(?:[^"\\]|\\.)*"/u;

const sanitizeJson = (text: string) => {
  const command = JSON_COMMAND.exec(text)?.[0] ?? "";

  return (
    command +
    text
      .slice(command.length)
      .replaceAll(JSON_TOKEN, (token, colon: string | undefined) => (colon ? token : '"?"'))
  );
};

interface SanitizeDbQueryParams {
  system: null | string;
  text: string;
}

export const sanitizeDbQuery = ({ system, text }: SanitizeDbQueryParams) => {
  if (system === "redis") {
    return text;
  }

  return system === "mongodb" ? sanitizeJson(text) : sanitizeSql(text);
};
