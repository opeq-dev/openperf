export const readIsoTime = (value: unknown): string => {
  if (typeof value === "string") {
    return value;
  }

  throw new TypeError(`Expected an ISO timestamp, received ${typeof value}`);
};
