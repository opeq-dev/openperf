import { mkdir } from "node:fs/promises";

import { ARTIFACTS_DIRECTORY, SDK_DIRECTORY } from "../../testing/constants";

export const packSdk = async () => {
  await mkdir(ARTIFACTS_DIRECTORY, { recursive: true });
  await Bun.$`bun run build`.cwd(SDK_DIRECTORY).quiet();
  await Bun.$`bun pm pack --filename ${ARTIFACTS_DIRECTORY}/openperf-sdk.tgz --quiet`
    .cwd(SDK_DIRECTORY)
    .quiet();
};
