import { rename, writeFile } from "node:fs/promises";

import { BINARY_ASSET } from "../../constants";
import type { Release } from "../../types";
import { readChecksum } from "./read-checksum";

const download = async (url: string) => {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`GitHub answered ${response.status} for ${url}`);
  }

  return response;
};

export const updateBinary = async (release: Release) => {
  const [binary, checksums] = await Promise.all([
    download(release.binaryUrl).then((response) => response.bytes()),
    download(release.checksumsUrl).then((response) => response.text()),
  ]);

  if (
    new Bun.CryptoHasher("sha256").update(binary).digest("hex") !==
    readChecksum(checksums, BINARY_ASSET)
  ) {
    throw new Error(`The checksum of ${BINARY_ASSET} ${release.version} does not match`);
  }

  await writeFile(`${process.execPath}.new`, binary, { mode: 0o755 });
  await rename(`${process.execPath}.new`, process.execPath);
};
