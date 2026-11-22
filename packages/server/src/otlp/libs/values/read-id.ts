const bytesToHex = (bytes: Uint8Array) => Buffer.from(bytes).toString("hex");

export const readId = (
  value: string | Uint8Array | undefined,
  byteLength: 16 | 8,
): null | string => {
  let hex: null | string = null;

  if (value instanceof Uint8Array) {
    hex = value.length === byteLength ? bytesToHex(value) : null;
  } else if (typeof value === "string" && value !== "") {
    const lower = value.toLowerCase();

    if (lower.length === byteLength * 2 && /^[0-9a-f]+$/u.test(lower)) {
      hex = lower;
    } else {
      const decoded = Buffer.from(value, "base64");

      hex =
        decoded.length === byteLength && decoded.toString("base64") === value
          ? bytesToHex(decoded)
          : null;
    }
  }

  return hex === null || /^0+$/u.test(hex) ? null : hex;
};
