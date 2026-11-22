export const convertNanosToIso = (nanos: bigint) => {
  const millis = new Date(Number(nanos / 1_000_000n)).toISOString().slice(0, -1);
  const micros = String((nanos / 1000n) % 1000n).padStart(3, "0");
  return `${millis}${micros}Z`;
};
