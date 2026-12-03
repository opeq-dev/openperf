export const readChecksum = (checksums: string, asset: string) => {
  return checksums
    .split("\n")
    .map((line) => line.trim().split(/\s+\*?/u))
    .find(([, name]) => name === asset)
    ?.at(0);
};
