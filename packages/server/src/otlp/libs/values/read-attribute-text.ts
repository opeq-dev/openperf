export const readAttributeText = (value: unknown): string => {
  if (value === null || value === undefined) {
    return "";
  }

  if (typeof value === "string") {
    return value;
  }

  if (typeof value === "number" || typeof value === "boolean" || typeof value === "bigint") {
    return String(value);
  }

  if (value instanceof Uint8Array) {
    return Buffer.from(value).toString("base64");
  }

  return JSON.stringify(value);
};
