import { ulid } from "ulid";

import { getSourceMapKey } from "./get-source-map-key";
import type { PreparedSourceMap } from "./types";

interface PrepareSourceMapParams {
  content: Uint8Array;
  file: string;
  projectId: string;
}

export const prepareSourceMap = ({
  content,
  file,
  projectId,
}: PrepareSourceMapParams): PreparedSourceMap => {
  const id = ulid();

  return {
    id,
    file,
    storageKey: getSourceMapKey({ projectId, id }),
    size: content.length,
    sha256: new Bun.CryptoHasher("sha256").update(content).digest("hex"),
  };
};
