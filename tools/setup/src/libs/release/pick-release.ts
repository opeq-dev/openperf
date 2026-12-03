import type { z } from "zod";

import { BINARY_ASSET, CHECKSUMS_ASSET } from "../../constants";
import type { Release } from "../../types";
import type { releasesSchema } from "./releases-schema";

export const pickRelease = (releases: z.infer<typeof releasesSchema>) => {
  return releases
    .filter((release) => !release.draft && !release.prerelease && /^v\d/u.test(release.tag_name))
    .map((release) => {
      return {
        version: release.tag_name.slice(1),
        binaryUrl: release.assets.find((asset) => asset.name === BINARY_ASSET)
          ?.browser_download_url,
        checksumsUrl: release.assets.find((asset) => asset.name === CHECKSUMS_ASSET)
          ?.browser_download_url,
      };
    })
    .find((release): release is Release => Boolean(release.binaryUrl && release.checksumsUrl));
};
