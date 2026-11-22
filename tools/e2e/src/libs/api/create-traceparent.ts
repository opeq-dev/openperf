const toHex = (size: number) =>
  Buffer.from(crypto.getRandomValues(new Uint8Array(size))).toString("hex");

export const createTraceparent = () => {
  const traceId = toHex(16);

  return { traceId, traceparent: `00-${traceId}-${toHex(8)}-01` };
};
