import { rename, writeFile } from "node:fs/promises";

import { BINARY_ASSET, BINARY_NAME } from "../../constants";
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

  try {
    await writeFile(`${process.execPath}.new`, binary, { mode: 0o755 });
    await rename(`${process.execPath}.new`, process.execPath);
  } catch (error) {
    throw new Error(
      `Could not replace ${process.execPath}. Run \`sudo ${BINARY_NAME} upgrade\`, or pass --no-self-update to keep this version.`,
      { cause: error },
    );
  }
};
