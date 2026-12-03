export const readChecksum = (checksums: string, asset: string) =>
  checksums
    .split("\n")
    .map((line) => line.trim().split(/\s+\*?/u))
    .find(([, name]) => name === asset)
    ?.at(0);
