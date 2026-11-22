export const createHexId = (byteLength: number): string => {
  return Array.from(crypto.getRandomValues(new Uint8Array(byteLength)), (byte) => {
    return byte.toString(16).padStart(2, "0");
  }).join("");
};
